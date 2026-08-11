import { EventEmitter2 } from '@nestjs/event-emitter';
import { ConfigService } from '@nestjs/config';
import { PaymentsService } from './payments.service';
import { OrdersService } from '../orders/orders.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('PaymentsService', () => {
 it('clears the cart when a payment is verified successfully', async () => {
  const deleteMany = jest.fn().mockResolvedValue({});
  const tx = {
   payment: { update: jest.fn().mockResolvedValue({}) },
   order: {
    update: jest.fn().mockResolvedValue({}),
    findUnique: jest.fn().mockResolvedValue({ userId: 'user-1' }),
   },
   cart: { findFirst: jest.fn().mockResolvedValue({ id: 'cart-1' }) },
   cartItem: { deleteMany },
  };

  const prisma = {
   payment: { findFirst: jest.fn().mockResolvedValue({ id: 'payment-1', orderId: 'order-1', amount: 100, status: 'PENDING' }) },
   $transaction: jest.fn(async (callback: any) => callback(tx)),
  } as unknown as PrismaService;

  const ordersService = {
   findOneById: jest.fn().mockResolvedValue({ id: 'order-1', userId: 'user-1', status: 'PENDING' }),
  } as unknown as OrdersService;

  const configService = { get: jest.fn().mockReturnValue('secret') } as unknown as ConfigService;
  const eventEmitter = { emit: jest.fn() } as unknown as EventEmitter2;

  const service = new PaymentsService(prisma, ordersService, configService, eventEmitter);
  (service as any).paystackRequest = jest.fn().mockResolvedValue({
   data: { status: 'success', currency: 'NGN', amount: 10000 },
  });

  await service.verifyPayment('ref-1');

  expect(deleteMany).toHaveBeenCalledWith({ where: { cartId: 'cart-1' } });
 });
});
