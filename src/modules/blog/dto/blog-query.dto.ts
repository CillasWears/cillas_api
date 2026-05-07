import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, Min, Max, IsEnum } from 'class-validator';
import { BlogStatus } from '../entities/blog-status.enum';
import { Type } from 'class-transformer';

export class BlogQueryDto {
 @IsString()
 @IsOptional()
 @ApiPropertyOptional()
 tag?: string;

 @IsEnum(BlogStatus)
 @IsOptional()
 @ApiPropertyOptional({ enum: BlogStatus })
 status?: BlogStatus;

 @Type(() => Number)
 @IsInt()
 @Min(1)
 @IsOptional()
 @ApiPropertyOptional({ default: 1 })
 page = 1;

 @Type(() => Number)
 @IsInt()
 @Min(1)
 @Max(50)
 @IsOptional()
 @ApiPropertyOptional({ default: 12 })
 limit = 12;
}