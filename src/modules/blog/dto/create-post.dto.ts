import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUrl, IsArray, IsEnum } from 'class-validator';
import { BlogStatus } from '../entities/blog-status.enum';

export class CreatePostDto {
 @IsString()
 @IsNotEmpty()
 @ApiProperty()
 title: string;

 @IsString()
 @IsNotEmpty()
 @ApiProperty()
 content: string;

 @IsString()
 @IsOptional()
 @ApiPropertyOptional()
 excerpt?: string;

 @IsString()
 @IsUrl()
 @IsOptional()
 @ApiPropertyOptional()
 featuredImage?: string;

 @IsEnum(BlogStatus)
 @IsOptional()
 @ApiPropertyOptional({ enum: BlogStatus })
 status?: BlogStatus;

 @IsArray()
 @IsString({ each: true })
 @IsOptional()
 @ApiPropertyOptional({ type: [String] })
 tags?: string[];
}