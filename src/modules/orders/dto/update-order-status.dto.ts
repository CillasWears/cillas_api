import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { OrderStatus } from '../entities/order-status.enum';

export class UpdateOrderStatusDto {
 @IsEnum(OrderStatus)
 @ApiProperty({ enum: OrderStatus })
 status: OrderStatus;
}