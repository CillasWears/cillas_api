import { IsString, IsUUID, IsInt, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddToCartDto {
 @IsString()
 @IsUUID()
 @ApiProperty({ description: 'Product ID', example: '550e8400-e29b-41d4-a716-446655440000' })
 productId: string;

 @IsString()
 @IsUUID()
 @ApiProperty({ description: 'Variant ID', example: '550e8400-e29b-41d4-a716-446655440001' })
 variantId: string;

 @IsInt()
 @Min(1)
 @Max(10)
 @ApiProperty({ description: 'Item quantity between 1-10', example: 1 })
 quantity: number;
}