import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ShippingAddressDto } from './shipping-address.dto';

export class CreateOrderDto {
 @ApiPropertyOptional({
  description: 'ID of a saved address',
  example: '123e4567-e89b-12d3-a456-426614174000'
 })
 @IsString()
 @IsUUID()
 @IsOptional()
 addressId?: string;

 @ApiPropertyOptional({
  description: 'Inline shipping address details',
  type: ShippingAddressDto,  // This is crucial!
  example: {
   street: '123 Main St',
   city: 'New York',
   state: 'NY',
   country: 'USA',
   postalCode: '10001'
  }
 })
 @ValidateNested()
 @Type(() => ShippingAddressDto)
 @IsOptional()
 shippingAddress?: ShippingAddressDto;
}