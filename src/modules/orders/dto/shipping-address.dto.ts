import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class ShippingAddressDto {
 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 street: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 city: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 state: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 country: string;

 @ApiPropertyOptional()
 @IsString()
 @IsOptional()
 postalCode?: string;
}