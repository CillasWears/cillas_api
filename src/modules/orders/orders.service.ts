import { Injectable, HttpException, HttpStatus, BadRequestException, NotFoundException } from '@nestjs/common';
import { OrderStatus } from './entities/order-status.enum';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ShippingAddressDto } from './dto/shipping-address.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrderCreatedEvent } from './events/order-created.event';
import { PrismaService } from 'src/prisma/prisma.service';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus } from '../payments/entities/payment-status.enum';

@Injectable()
export class OrdersService {
 constructor(
  private readonly prisma: PrismaService,
  private readonly cartService: CartService,
  private readonly eventEmitter: EventEmitter2,
  private readonly configService: ConfigService,
 ) { }

 async createOrder(userId: string, dto: CreateOrderDto) {
  // Validate shipping address input
  if (dto.addressId && dto.shippingAddress) {
   throw new HttpException('Provide either addressId or shippingAddress, not both', HttpStatus.BAD_REQUEST);
  }
  if (!dto.addressId && !dto.shippingAddress) {
   throw new HttpException('Shipping address is required', HttpStatus.BAD_REQUEST);
  }

  // Fetch shipping address
  let shippingAddress: ShippingAddressDto;
  if (dto.addressId) {
   const address = await this.prisma.address.findFirst({
    where: { id: dto.addressId, userId },
   });
   if (!address) {
    throw new HttpException('Address not found', HttpStatus.NOT_FOUND);
   }
   shippingAddress = {
    street: address.street,
    city: address.city,
    state: address.state,
    country: address.country,
    postalCode: address.postalCode ?? undefined,
   };
  } else if (dto.shippingAddress) {
   shippingAddress = dto.shippingAddress;
  } else {
   // This should never happen due to earlier validation, but it keeps TypeScript happy
   throw new HttpException('Shipping address is required', HttpStatus.BAD_REQUEST);
  }

  // Get cart items
  const cart = await this.cartService.getCart(userId);
  if (cart.items.length === 0) {
   throw new HttpException('Cart is empty', HttpStatus.BAD_REQUEST);
  }

  // Validate inventory
  interface ValidatedItem {
   variantId: string;
   productId: string;
   quantity: number;
   price: number;
   productName: string;
   variantSku: string;
  }

  const validatedItems: ValidatedItem[] = [];
  for (const item of cart.items) {
   const variant = await this.prisma.productVariant.findFirst({
    where: { id: item.variantId },
    include: { product: true },
   });
   if (!variant || variant.inventory < item.quantity) {
    throw new HttpException(
     `Insufficient stock for ${variant?.product.name}`,
     HttpStatus.BAD_REQUEST,
    );
   }
   validatedItems.push({
    variantId: item.variantId,
    productId: variant.productId,
    quantity: item.quantity,
    price: variant.price.toNumber(), // Convert Decimal to number
    productName: variant.product.name,
    variantSku: variant.sku,
   });
  }

  // Calculate total amount
  const totalAmount = validatedItems.reduce((sum, item) => {
   return sum + item.price * item.quantity;
  }, 0);

  // Create order in transaction
  const order = await this.prisma.$transaction(async (tx) => {
   return tx.order.create({
    data: {
     userId,
     status: 'PENDING' as any,
     totalAmount,
     shippingAddress: {
      street: shippingAddress.street,
      city: shippingAddress.city,
      state: shippingAddress.state,
      country: shippingAddress.country,
      postalCode: shippingAddress.postalCode,
     },
     items: {
      create: validatedItems.map((item) => ({
       productId: item.productId,
       variantId: item.variantId,
       quantity: item.quantity,
       unitPrice: item.price,
      })),
     },
    },
   });
  });

  // Emit order created event
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
   throw new HttpException('User not found', HttpStatus.NOT_FOUND);
  }


  // console.log('EVENT DATA:', {
  //  shippingAddress,
  // });
  this.eventEmitter.emit('order.created', new OrderCreatedEvent({
   orderId: order.id,
   userId,
   email: user.email,
   firstName: user.firstName,
   totalAmount,
   items: validatedItems.map((item) => ({
    productName: item.productName,
    variantSku: item.variantSku,
    quantity: item.quantity,
    unitPrice: item.price,
   })),
   shippingAddress,
  }));

  return order;
 }

 private generateReference(): string {
  return `CILLA-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
 }

 private async paystackRequest(endpoint: string, method: string, data?: any) {
  const response = await axios({
   method,
   url: `https://api.paystack.co${endpoint}`,
   headers: {
    Authorization: `Bearer ${this.configService.get('paystack.secretKey')}`,
    'Content-Type': 'application/json',
   },
   data,
  });
  return response.data;
 }

 async retryPayment(userId: string, orderId: string) {
  const order = await this.findOne(userId, orderId);
  if (!order) {
   throw new NotFoundException('Order not found');
  }

  if (![OrderStatus.PENDING, OrderStatus.FAILED].includes(order.status as OrderStatus)) {
   throw new BadRequestException('Order is not eligible for payment retry');
  }

  const existingPayment = await this.prisma.payment.findFirst({
   where: { orderId },
  });

  if (existingPayment?.status === PaymentStatus.SUCCESS) {
   throw new BadRequestException('Order has already been paid');
  }

  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
   throw new NotFoundException('User not found');
  }

  const reference = this.generateReference();
  const amountInKobo = Math.round(Number(order.totalAmount) * 100);
  const paystackResponse = await this.paystackRequest(
   '/transaction/initialize',
   'POST',
   {
    email: user.email,
    amount: amountInKobo,
    currency: 'NGN',
    reference,
    callback_url: `${this.configService.get('FRONTEND_URL')}/checkout/callback`,
    metadata: {
     orderId: order.id,
     userId: user.id,
    },
   },
  );

  await this.prisma.payment.upsert({
   where: { orderId },
   update: {
    paystackReference: reference,
    amount: Number(order.totalAmount),
    status: PaymentStatus.PENDING,
    paidAt: null,
   },
   create: {
    orderId: order.id,
    paystackReference: reference,
    amount: Number(order.totalAmount),
    status: PaymentStatus.PENDING,
   },
  });

  await this.prisma.order.update({
   where: { id: orderId },
   data: { status: OrderStatus.PROCESSING },
  });

  return {
   authorizationUrl: paystackResponse.data.authorization_url,
   reference,
   amount: Number(order.totalAmount),
  };
 }

 async findAll(userId: string) {
  return await this.prisma.order.findMany({
   where: { userId },
   orderBy: { createdAt: 'desc' },
   include: {
    items: {
     include: {
      product: true,
      variant: true,
     },
    },
   },
  });
 }

 async findOne(userId: string, orderId: string) {
  const order = await this.prisma.order.findFirst({
   where: { id: orderId, userId },
   include: {
    items: {
     include: {
      product: true,
      variant: true,
     },
    },
   },
  });
  if (!order) {
   throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
  }
  return order;
 }

 async findOneById(orderId: string) {
  return await this.prisma.order.findFirst({
   where: { id: orderId },
   include: {
    items: {
     include: {
      product: true,
      variant: true,
     },
    },
    payment: true,
   },
  });
 }

 async updateStatus(orderId: string, status: OrderStatus) {
  const order = await this.findOneById(orderId);
  if (!order) {
   throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
  }

  // Validate status transitions
  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
   PENDING: [OrderStatus.PAID, OrderStatus.CANCELLED, OrderStatus.FAILED],
   PAID: [OrderStatus.PROCESSING],
   PROCESSING: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
   SHIPPED: [OrderStatus.DELIVERED],
   DELIVERED: [],
   CANCELLED: [],
   FAILED: [OrderStatus.CANCELLED],
  };

  const allowedStatuses = validTransitions[order.status as OrderStatus];
  if (!allowedStatuses.includes(status)) {
   throw new HttpException(
    `Invalid status transition from ${order.status} to ${status}`,
    HttpStatus.BAD_REQUEST
   );
  }

  // Update order status
  return await this.prisma.order.update({
   where: { id: orderId },
   data: { status: status as any },
  });
 }

 async cancelOrder(userId: string, orderId: string) {
  const order = await this.findOne(userId, orderId);
  if (!order) {
   throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
  }

  if (![OrderStatus.PENDING, OrderStatus.PROCESSING, OrderStatus.FAILED].includes(order.status as OrderStatus)) {
   throw new HttpException('Only pending, processing, or failed orders can be cancelled', HttpStatus.BAD_REQUEST);
  }

  const updatedOrder = await this.prisma.order.update({
   where: { id: orderId },
   data: { status: OrderStatus.CANCELLED },
  });

  return {
   message: 'Order cancelled successfully',
   order: updatedOrder
  };
 }
}