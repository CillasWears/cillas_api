import { IsString, IsUUID, IsOptional, IsNumber, Min, IsBoolean, IsInt, Max, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ProductQueryDto {
 @IsString()
 @IsUUID()
 @IsOptional()
 @ApiPropertyOptional()
 categoryId?: string;

 @IsNumber()
 @Min(0)
 @IsOptional()
 @ApiPropertyOptional()
 minPrice?: number;

 @IsNumber()
 @Min(0)
 @IsOptional()
 @ApiPropertyOptional()
 maxPrice?: number;

 @IsBoolean()
 @IsOptional()
 @ApiPropertyOptional()
 isActive?: boolean;

 @IsEnum(['newest', 'price_asc', 'price_desc'])
 @IsOptional()
 @ApiPropertyOptional()
 sortBy?: string;

 @IsInt()
 @Min(1)
 @IsOptional()
 @ApiPropertyOptional()
 page?: number = 1;

 @IsInt()
 @Min(1)
 @Max(50)
 @IsOptional()
 @ApiPropertyOptional()
 limit?: number = 12;
}