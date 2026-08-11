import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CartModule } from '../cart/cart.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Module({
 imports: [PrismaModule, CartModule, ScheduleModule.forRoot()],
 controllers: [OrdersController],
 providers: [OrdersService, JwtAuthGuard],
 exports: [OrdersService]
})
export class OrdersModule { }