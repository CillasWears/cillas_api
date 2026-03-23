import { Injectable, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { OrderStatus } from './entities/order-status.enum';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ShippingAddressDto } from './dto/shipping-address.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrderCreatedEvent } from './events/order-created.event';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OrdersService {
 constructor(
  private readonly prisma: PrismaService,
  private readonly cartService: CartService,
  private readonly eventEmitter: EventEmitter2,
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
   const newOrder = await tx.order.create({
    data: {
     userId,
     status: 'PENDING',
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

   // Clear cart
   // find the cart user
   const userCart = await tx.cart.findFirst({ where: { userId } });
   if (userCart) {
    await tx.cartItem.deleteMany({ where: { cartId: userCart.id } });
   }

   // await tx.cart.deleteMany({ where: { userId } });

   return newOrder;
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
   PENDING: [OrderStatus.PAID, OrderStatus.CANCELLED],
   PAID: [OrderStatus.PROCESSING],
   PROCESSING: [OrderStatus.SHIPPED],
   SHIPPED: [OrderStatus.DELIVERED],
   DELIVERED: [],
   CANCELLED: []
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
   data: { status },
  });
 }

 async cancelOrder(userId: string, orderId: string) {
  const order = await this.findOne(userId, orderId);
  if (!order) {
   throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
  }

  if (order.status !== 'PENDING') {
   throw new HttpException('Only pending orders can be cancelled', HttpStatus.BAD_REQUEST);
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