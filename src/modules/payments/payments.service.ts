import {
 Injectable,
 InternalServerErrorException,
 ForbiddenException,
 BadRequestException,
 NotFoundException,
 UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { InitializePaymentDto } from './dto/initialize-payment.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import axios from 'axios';
import { PaymentStatus } from './entities/payment-status.enum';
import { OrderStatus } from '../orders/entities/order-status.enum';
import * as crypto from 'crypto';

@Injectable()
export class PaymentsService {
 constructor(
  private readonly prisma: PrismaService,
  private readonly ordersService: OrdersService,
  private readonly configService: ConfigService,
  private readonly eventEmitter: EventEmitter2,
 ) { }

 private async paystackRequest(endpoint: string, method: string, data?: any) {
  try {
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
  } catch (error) {
   throw new InternalServerErrorException('Paystack service unavailable');
  }
 }

 private generateReference(): string {
  return `CILLA-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
 }

 private verifyWebhookSignature(rawBody: Buffer, signature: string): boolean {
  const secret = this.configService.get<string>('paystack.webhookSecret');
  if (!secret) {
   return false;
  }
  const hash = crypto
   .createHmac('sha512', secret)
   .update(rawBody)
   .digest('hex');
  return hash === signature;
 }

 private async reduceInventory(orderId: string, prisma: any): Promise<void> {
  const orderItems = await prisma.orderItem.findMany({
   where: { orderId },
   include: { variant: true },
  });

  for (const item of orderItems) {
   const newInventory = Math.max(0, item.variant.inventory - item.quantity);
   if (item.variant.inventory - item.quantity < 0) {
    console.warn(
     `Inventory for variant ${item.variantId} would go below 0. Setting to 0.`,
    );
   }
   await prisma.productVariant.update({
    where: { id: item.variantId },
    data: { inventory: newInventory },
   });
  }
 }

 async initializePayment(userId: string, dto: InitializePaymentDto) {
  // 1. Fetch order
  const order = await this.ordersService.findOneById(dto.orderId);
  if (!order) {
   throw new NotFoundException('Order not found');
  }
  const totalAmount = Number(order.totalAmount); // Convert Decimal to number

  // 2. Verify order belongs to user
  if (order.userId !== userId) {
   throw new ForbiddenException('Access denied');
  }

  // 3. Verify order status is PENDING
  if (order.status !== 'PENDING') {
   throw new BadRequestException('Order is not in a payable state');
  }

  // 4. Check for existing payment record
  const existingPayment = await this.prisma.payment.findFirst({
   where: { orderId: dto.orderId },
  });

  if (existingPayment) {
   if (existingPayment.status === PaymentStatus.SUCCESS) {
    throw new BadRequestException('Order has already been paid');
   }

   if (existingPayment.status === PaymentStatus.PENDING) {
    return {
     authorizationUrl: '', // Will be populated from Paystack response
     reference: existingPayment.paystackReference,
     amount: existingPayment.amount,
    };
   }
  }

  // 5. Fetch user email
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
   throw new NotFoundException('User not found');
  }

  // 6. Convert amount to kobo
  const amountInKobo = Math.round(totalAmount * 100);

  // 7. Initialize Paystack transaction
  const reference = this.generateReference();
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

  // 8. Create payment record
  await this.prisma.payment.create({
   data: {
    orderId: order.id,
    paystackReference: reference,
    amount: amountInKobo / 100,
    status: PaymentStatus.PENDING,
   },
  });

  return {
   authorizationUrl: paystackResponse.data.authorization_url,
   reference,
   amount: amountInKobo / 100,
  };
 }

 async verifyPayment(reference: string) {
  // 1. Find payment record
  const payment = await this.prisma.payment.findFirst({
   where: { paystackReference: reference },
  });

  if (!payment) {
   throw new NotFoundException('Payment record not found');
  }

  // 2. Verify payment belongs to user's order
  const order = await this.ordersService.findOneById(payment.orderId);
  if (!order) {
   throw new NotFoundException('Order not found');
  }
  // if (order.userId !== userId) {
  //  throw new ForbiddenException('Access denied');
  // }

  // 3. Skip if already successful
  if (payment.status === PaymentStatus.SUCCESS) {
   return payment;
  }

  // 4. Verify with Paystack
  const paystackResponse = await this.paystackRequest(
   `/transaction/verify/${reference}`,
   'GET',
  );

  // 5. Validate Paystack response
  if (paystackResponse.data.status !== 'success') {
   throw new BadRequestException('Payment verification failed');
  }

  if (paystackResponse.data.currency !== 'NGN') {
   throw new BadRequestException('Invalid payment currency');
  }

  const verifiedAmount = paystackResponse.data.amount / 100;
  if (Math.abs(verifiedAmount - Number(payment.amount)) > 0.01) {
   throw new BadRequestException('Payment amount mismatch');
  }

  // 6. Update payment and order status in transaction
  const updatedPayment = await this.prisma.$transaction(async (tx) => {
   const paymentUpdate = await tx.payment.update({
    where: { id: payment.id },
    data: {
     status: PaymentStatus.SUCCESS,
     paidAt: new Date(),
    },
   });

   await tx.order.update({
    where: { id: order.id },
    data: { status: OrderStatus.PAID },
   });

   return {
    success: true,
    ...paymentUpdate
   };
  });

  // 7. Emit payment verified event
  this.eventEmitter.emit('payment.verified', {
   orderId: payment.orderId,
   userId: order.userId,
   reference,
   amount: payment.amount,
  });

  return updatedPayment;
 }

 async handleWebhook(rawBody: Buffer, signature: string) {
  // 1. Verify webhook signature
  if (!this.verifyWebhookSignature(rawBody, signature)) {
   throw new UnauthorizedException('Invalid webhook signature');
  }

  // 2. Parse webhook payload
  const payload = JSON.parse(rawBody.toString());
  const { event, data } = payload;

  // 3. Handle charge.success or charge.failed events
  if (event === 'charge.failed') {
   const reference = data.reference;
   const payment = await this.prisma.payment.findFirst({
    where: { paystackReference: reference },
   });

   if (!payment) {
    console.warn(`Webhook received for unknown payment reference: ${reference}`);
    return { received: true };
   }

   if (payment.status === PaymentStatus.SUCCESS) {
    return { received: true };
   }

   try {
    await this.prisma.$transaction(async (tx) => {
     await tx.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.FAILED },
     });

     await tx.order.update({
      where: { id: payment.orderId },
      data: { status: 'FAILED' as any },
     });
    });
   } catch (error) {
    console.error(`Failed to process failed payment webhook for reference: ${reference}`, error);
   }

   return { received: true };
  }

  if (event !== 'charge.success') {
   console.log(`Received unhandled Paystack event: ${event}`);
   return { received: true };
  }

  // 4. Extract data from payload
  const reference = data.reference;
  const status = data.status;
  const amount = data.amount; // in kobo
  const currency = data.currency;
  const orderId = data.metadata?.orderId;
  const userId = data.metadata?.userId;

  // 5. Find payment record
  const payment = await this.prisma.payment.findFirst({
   where: { paystackReference: reference },
  });

  if (!payment) {
   console.warn(
    `Webhook received for unknown payment reference: ${reference}`,
   );
   return { received: true };
  }

  // 6. Idempotency check — skip if already processed
  if (payment.status === PaymentStatus.SUCCESS) {
   console.log(
    `Duplicate webhook received for already-paid reference: ${reference}`,
   );
   return { received: true };
  }

  // 7. Validate payment data
  if (status !== 'success') {
   console.log(
    `Webhook received with non-success status: ${status} for reference: ${reference}`,
   );
   return { received: true };
  }

  if (currency !== 'NGN') {
   console.warn(
    `Webhook received with invalid currency: ${currency} for reference: ${reference}`,
   );
   return { received: true };
  }

  const amountInNaira = amount / 100;
  if (Math.abs(amountInNaira - Number(payment.amount)) > 0.01) {
   console.warn(
    `PAYMENT AMOUNT MISMATCH: possible fraud attempt. Reference: ${reference}, Expected: ${Number(payment.amount)}, Received: ${amountInNaira}`,
   );
   return { received: true };
  }

  // 8. Update payment, order status, and reduce inventory in a single transaction
  try {
   await this.prisma.$transaction(async (tx) => {
    await tx.payment.update({
     where: { id: payment.id },
     data: {
      status: PaymentStatus.SUCCESS,
      paidAt: new Date(),
     },
    });

    await tx.order.update({
     where: { id: payment.orderId },
     data: { status: 'PAID' as any },
    });

    const order = await tx.order.findUnique({ where: { id: payment.orderId } });
    if (order?.userId) {
     const userCart = await tx.cart.findFirst({ where: { userId: order.userId } });
     if (userCart) {
      await tx.cartItem.deleteMany({ where: { cartId: userCart.id } });
     }
    }

    await this.reduceInventory(payment.orderId, tx);
   });
  } catch (error) {
   console.error(
    `Failed to process webhook for reference: ${reference}`,
    error,
   );
   return { received: true };
  }

  // 9. Emit payment.verified event
  this.eventEmitter.emit('payment.verified', {
   orderId: payment.orderId,
   userId,
   reference,
   amount: payment.amount,
  });

  // 10. Return acknowledgement
  return { received: true };
 }
}
