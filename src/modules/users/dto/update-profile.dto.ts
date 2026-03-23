import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateProfileDto {
 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 @IsOptional()
 firstName?: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 @IsOptional()
 lastName?: string;
}