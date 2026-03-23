import { INestApplication, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient
 implements OnModuleInit, OnModuleDestroy {

 constructor() {
  super({
   adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
   }),
  });
 }

 async onModuleInit() {
  await this.$connect();
 }

 async onModuleDestroy() {
  await this.$disconnect();
 }

 async enableShutdownHooks(app: INestApplication) {
  this.$on('beforeExit' as never, async () => {
   await app.close();
  });
 }
}