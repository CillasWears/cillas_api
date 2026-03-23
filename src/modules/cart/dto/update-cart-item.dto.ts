import { IsInt, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartItemDto {
 @IsInt()
 @Min(1)
 @Max(10)
 @ApiProperty({ description: 'Updated quantity between 1-10', example: 2 })
 quantity: number;
}