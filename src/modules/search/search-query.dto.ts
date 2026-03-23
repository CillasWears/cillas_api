import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class SearchQueryDto {
 @IsString()
 @IsNotEmpty()
 @MinLength(2, { message: 'Search query must be at least 2 characters' })
 @ApiProperty({ description: 'Search query string', minLength: 2 })
 q: string;
}