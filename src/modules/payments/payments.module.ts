import { Module } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrdersModule } from '../orders/orders.module';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
 imports: [OrdersModule],
 controllers: [PaymentsController],
 providers: [PaymentsService, JwtAuthGuard],
 exports: [PaymentsService],
})
export class PaymentsModule { }