import { Controller, Post, Get, Param, UseGuards, Req, HttpException, HttpStatus, Body, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role } from 'src/common/enums/role.enum';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
 constructor(private readonly ordersService: OrdersService) { }

 @Post()
 @UseGuards(JwtAuthGuard)
 @ApiBearerAuth()
 @ApiBody({ type: CreateOrderDto })
 @ApiOperation({ summary: 'Create new order from cart' })
 @ApiResponse({ status: 201, description: 'Order created successfully' })
 @ApiResponse({ status: 400, description: 'Invalid request data' })
 async createOrder(@CurrentUser() userId: any, @Body() req: CreateOrderDto) {
  try {
   const order = await this.ordersService.createOrder(userId.id, req);
   return { order, message: 'Order created successfully' };
  } catch (error: unknown) {
   const message = error instanceof Error ? error.message : 'Unexpected error';
   throw new HttpException(message, HttpStatus.BAD_REQUEST);
  }
 }

 @Get()
 @UseGuards(JwtAuthGuard)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Get all orders for authenticated user' })
 @ApiResponse({ status: 200, description: 'Orders retrieved successfully' })
 async findAll(@CurrentUser() userId: any) {
  return await this.ordersService.findAll(userId.id);
 }

 @Get(':id')
 @UseGuards(JwtAuthGuard)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Get order details' })
 @ApiResponse({ status: 200, description: 'Order retrieved successfully' })
 @ApiResponse({ status: 404, description: 'Order not found' })
 async findOne(@CurrentUser() userId: any, @Param('id') orderId: string) {
  return await this.ordersService.findOne(userId.id, orderId);
 }

 @Post(':id/retry-payment')
 @UseGuards(JwtAuthGuard)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Retry payment for an order' })
 @ApiResponse({ status: 201, description: 'Payment initialized successfully' })
 async retryPayment(@CurrentUser() userId: any, @Param('id') orderId: string) {
  return await this.ordersService.retryPayment(userId.id, orderId);
 }

 @Patch(':id/status')
 @UseGuards(JwtAuthGuard, RolesGuard)
 @Roles(Role.ADMIN)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Update order status (ADMIN only)' })
 @ApiResponse({ status: 200, description: 'Order status updated successfully' })
 @ApiResponse({ status: 400, description: 'Invalid status transition' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 403, description: 'Forbidden (not ADMIN)' })
 @ApiResponse({ status: 404, description: 'Order not found' })
 async updateOrderStatus(
  @Param('id') orderId: string,
  @Body() dto: UpdateOrderStatusDto
 ) {
  return await this.ordersService.updateStatus(orderId, dto.status);
 }

 @Post(':id/cancel')
 @UseGuards(JwtAuthGuard)
 @ApiBearerAuth()
 @ApiOperation({ summary: 'Cancel order (Customer)' })
 @ApiResponse({
  status: 200,
  description: 'Order cancelled successfully',
  type: Object
 })
 @ApiResponse({ status: 400, description: 'Order cannot be cancelled' })
 @ApiResponse({ status: 401, description: 'Unauthorized' })
 @ApiResponse({ status: 404, description: 'Order not found' })
 async cancelOrder(
  @CurrentUser() userId: any,
  @Param('id') orderId: string
 ) {
  return await this.ordersService.cancelOrder(userId.id, orderId);
 }
}