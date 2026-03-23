import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
 @ApiProperty({ example: 'valid_reset_token_hash' })
 @IsString()
 @IsNotEmpty()
 token: string;

 @ApiProperty({ example: 'newSecurePassword123!', minLength: 8 })
 @IsString()
 @MinLength(8)
 newPassword: string;
}