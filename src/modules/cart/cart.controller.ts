import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  CartResponse,
  CartItem,
  ProductDetails,
  VariantDetails
} from './interfaces/cart.interfaces';


@ApiTags('Cart')
@Controller('cart')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cartService: CartService) { }

  @Get()
  @ApiOperation({ summary: 'Get user cart' })
  @ApiResponse({
    status: 200,
    description: 'Returns the user cart with items and subtotal',
    type: CartResponse,
  })
  async getCart(@CurrentUser() userId: any) {
    // console.log(userId)
    return this.cartService.getCart(userId.id);
  }

  @Post()
  @ApiOperation({ summary: 'Add item to cart' })
  @ApiBody({ type: AddToCartDto })
  @ApiResponse({
    status: 201,
    description: 'Item added to cart',
    type: CartResponse,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request or insufficient stock'
  })
  @ApiResponse({
    status: 404,
    description: 'Product or variant not found'
  })
  async addToCart(
    @CurrentUser() userId: any,
    @Body() dto: AddToCartDto,
  ) {
    return this.cartService.addToCart(userId.id, dto);
  }

  @Put(':itemId')
  @ApiOperation({ summary: 'Update cart item quantity' })
  @ApiBody({ type: UpdateCartItemDto })
  @ApiResponse({
    status: 200,
    description: 'Cart item updated',
    type: CartResponse,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid quantity or insufficient stock'
  })
  @ApiResponse({
    status: 404,
    description: 'Cart item not found'
  })
  async updateCartItem(
    @CurrentUser() userId: any,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateCartItem(userId.id, itemId, dto);
  }

  @Delete(':itemId')
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiResponse({
    status: 200,
    description: 'Item removed from cart',
    type: CartResponse,
  })
  @ApiResponse({
    status: 404,
    description: 'Cart item not found'
  })
  async removeCartItem(
    @CurrentUser() userId: any,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.cartService.removeCartItem(userId.id, itemId);
  }
}