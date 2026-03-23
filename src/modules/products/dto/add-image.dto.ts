import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class AddImageDto {
 @ApiPropertyOptional()
 @IsString()
 @IsOptional()
 altText?: string;

 @ApiPropertyOptional()
 @Transform(({ value }) => {
  if (value === '' || value === undefined || value === null) return undefined;
  return Number(value);
 })
 @IsInt()
 @Min(0)
 @IsOptional()
 position?: number;
}