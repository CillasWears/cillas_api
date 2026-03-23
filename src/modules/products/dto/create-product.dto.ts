import { IsString, IsNotEmpty, IsNumber, Min, IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
 @IsString()
 @IsNotEmpty()
 @ApiProperty()
 name: string;

 @IsString()
 @IsNotEmpty()
 @ApiProperty()
 description: string;

 @IsNumber()
 @Min(0)
 @ApiProperty()
 basePrice: number;

 @IsString()
 @IsUUID()
 @ApiProperty()
 categoryId: string;

 @IsBoolean()
 @IsOptional()
 @ApiPropertyOptional()
 isActive?: boolean;
}