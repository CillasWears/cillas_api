import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class CreateAddressDto {
 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 street: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 city: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 state: string;

 @ApiProperty()
 @IsString()
 @IsNotEmpty()
 country: string;

 @ApiProperty()
 @IsString()
 @IsOptional()
 postalCode?: string;

 @ApiProperty()
 @IsBoolean()
 @IsOptional()
 isDefault?: boolean;
}