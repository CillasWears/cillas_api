import { Controller, Post, Body, UseGuards, Query, UnauthorizedException, BadRequestException, Req, Headers } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { InitializePaymentDto } from './dto/initialize-payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiHeader } from '@nestjs/swagger';
import type { Request } from 'express';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
 constructor(private readonly paymentsService: PaymentsService) { }

 @Post('initialize')
 @UseGuards(JwtAuthGuard)
 @ApiOperation({ summary: 'Initialize Paystack payment' })
 @ApiResponse({ status: 201, description: 'Payment initialized successfully' })
 @ApiResponse({ status: 400, description: 'Order is not in a payable state or already paid' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 403, description: 'Order does not belong to user' })
 async initializePayment(
  @CurrentUser() user: { id: string },
  @Body() dto: InitializePaymentDto
 ) {
  if (!user?.id) throw new UnauthorizedException();
  return this.paymentsService.initializePayment(user.id, dto);
 }

 @Post('verify')
 @UseGuards(JwtAuthGuard)
 @ApiOperation({ summary: 'Verify Paystack payment' })
 @ApiQuery({ name: 'reference', required: true })
 @ApiResponse({ status: 200, description: 'Payment verified successfully' })
 @ApiResponse({ status: 400, description: 'Verification failed or amount mismatch' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 403, description: 'Payment does not belong to user' })
 @ApiResponse({ status: 404, description: 'Payment record not found' })
 async verifyPayment(
  @CurrentUser() user: { id: string },
  @Query('reference') reference: string
 ) {
  if (!user?.id) throw new UnauthorizedException();
  if (!reference) throw new BadRequestException('Reference is required');
  return this.paymentsService.verifyPayment(reference, user.id);
 }

 @Post('webhook')
 @ApiOperation({ summary: 'Paystack webhook handler' })
 @ApiHeader({ name: 'x-paystack-signature', description: 'Paystack webhook signature' })
 @ApiResponse({ status: 200, description: 'Webhook received' })
 async handleWebhook(
  @Req() req: RawBodyRequest<Request>,
  @Headers('x-paystack-signature') signature: string,
 ) {
  const rawBody = req.rawBody ?? Buffer.alloc(0);
  return this.paymentsService.handleWebhook(rawBody, signature);
 }
}
