import { IsString, IsOptional, IsNumber, Min, IsInt, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVariantDto {
 @IsString()
 @IsOptional()
 @ApiPropertyOptional()
 size?: string;

 @IsString()
 @IsOptional()
 @ApiPropertyOptional()
 color?: string;

 @IsNumber()
 @Min(0)
 @ApiProperty()
 price: number;

 @IsInt()
 @Min(0)
 @ApiProperty()
 inventory: number;

 @IsString()
 @IsNotEmpty()
 @ApiProperty()
 sku: string;
}