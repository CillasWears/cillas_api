import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
 constructor(private readonly authService: AuthService) { }

 @Post('forgot-password')
 @Public()
 @ApiOperation({ summary: 'Request password reset' })
 @ApiResponse({
  status: 200,
  description: 'Always returns success regardless of email existence',
  type: Object,
  schema: { example: { message: "If this email exists, a reset link has been sent" } }
 })
 async forgotPassword(@Body() dto: ForgotPasswordDto) {
  return this.authService.forgotPassword(dto.email);
 }

 @Post('reset-password')
 @Public()
 @ApiOperation({ summary: 'Reset password using valid token' })
 @ApiResponse({
  status: 200,
  description: 'Password reset successful',
  type: Object,
  schema: { example: { message: "Password reset successful. Please log in with your new password." } }
 })
 @ApiResponse({
  status: 400,
  description: 'Invalid or expired token',
  type: Object,
  schema: { example: { message: "Invalid or expired reset token", statusCode: 400 } }
 })
 async resetPassword(@Body() dto: ResetPasswordDto) {
  return this.authService.resetPassword(dto);
 }

 @Public()
 @Post('register')
 @HttpCode(HttpStatus.CREATED)
 @ApiOperation({ summary: 'Register a new customer account' })
 @ApiResponse({ status: 201, description: 'User registered successfully' })
 @ApiResponse({ status: 409, description: 'Email already in use' })
 async register(@Body() registerDto: RegisterDto) {
  return this.authService.register(registerDto);
 }

 @Public()
 @Post('login')
 @HttpCode(HttpStatus.OK)
 @ApiOperation({ summary: 'Login with email and password' })
 @ApiResponse({ status: 200, description: 'Login successful' })
 @ApiResponse({ status: 401, description: 'Invalid credentials' })
 async login(@Body() loginDto: LoginDto) {
  return this.authService.login(loginDto);
 }

 @Get('me')
 @UseGuards(JwtAuthGuard)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Get current authenticated user' })
 @ApiResponse({ status: 200, description: 'Current user returned' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 async getMe(@CurrentUser() user: { id: string }) {
  return this.authService.getMe(user.id);
 }
}
