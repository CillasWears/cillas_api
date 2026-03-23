import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

type CartWithItems = {
 id: string;
 userId: string;
 items: {
  id: string;
  product: {
   id: string;
   name: string;
   slug: string;
   basePrice: number;
  };
  variant: {
   id: string;
   size: string;
   color: string;
   price: number;
   inventory: number;
   sku: string;
  };
  quantity: number;
 }[];
};

@Injectable()
export class CartService {
 constructor(private prisma: PrismaService) { }

 private async getOrCreateCart(userId: string) {
  return this.prisma.cart.upsert({
   where: { userId },
   create: { userId },
   update: {},
   include: { items: true },
  });
 }

 async getCart(userId: string) {
  const cart = await this.prisma.cart.findUnique({
   where: { userId },
   include: {
    items: {
     include: {
      product: {
       select: {
        id: true,
        name: true,
        slug: true,
        basePrice: true,
       },
      },
      variant: {
       select: {
        id: true,
        size: true,
        color: true,
        price: true,
        inventory: true,
        sku: true,
       },
      },
     },
    },
   },
  });

  if (!cart) {
   return this.getOrCreateCart(userId);
  }

  const subtotal = cart.items.reduce(
   (sum, item) => sum + Number(item.variant.price) * item.quantity,
   0,
  );

  return {
   ...cart,
   subtotal,
   itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
  };
 }

 async addToCart(userId: string, dto: AddToCartDto) {
  console.log('Adding to cart:', { userId, ...dto });
  // Validate product
  const product = await this.prisma.product.findUnique({
   where: {
    id: dto.productId,
    isActive: true
   },
  });

  if (!product) {
   throw new NotFoundException('Product not found');
  }

  // Validate variant
  const variant = await this.prisma.productVariant.findUnique({
   where: {
    id: dto.variantId,
    productId: dto.productId
   },
  });

  if (!variant) {
   throw new NotFoundException('Variant not found');
  }

  if (variant.inventory < dto.quantity) {
   throw new BadRequestException('Insufficient stock');
  }

  const cart = await this.getOrCreateCart(userId);

  // Check for existing item with same variant
  const existingItem = await this.prisma.cartItem.findFirst({
   where: {
    cartId: cart.id,
    variantId: dto.variantId,
   },
  });

  if (existingItem) {
   const newQuantity = existingItem.quantity + dto.quantity;

   if (newQuantity > 10) {
    throw new BadRequestException('Maximum quantity of 10 per item exceeded');
   }

   if (variant.inventory < newQuantity) {
    throw new BadRequestException('Insufficient stock for requested quantity');
   }

   await this.prisma.cartItem.update({
    where: { id: existingItem.id },
    data: { quantity: newQuantity },
   });
  } else {
   await this.prisma.cartItem.create({
    data: {
     cartId: cart.id,
     productId: dto.productId,
     variantId: dto.variantId,
     quantity: dto.quantity,
    },
   });
  }

  return this.getCart(userId);
 }

 async updateCartItem(userId: string, itemId: string, dto: UpdateCartItemDto) {
  const cart = await this.getOrCreateCart(userId);

  const item = await this.prisma.cartItem.findFirst({
   where: {
    id: itemId,
    cartId: cart.id,
   },
   include: {
    variant: true,
   },
  });

  if (!item) {
   throw new NotFoundException('Cart item not found');
  }

  if (item.variant.inventory < dto.quantity) {
   throw new BadRequestException('Insufficient stock');
  }

  await this.prisma.cartItem.update({
   where: { id: itemId },
   data: { quantity: dto.quantity },
  });

  return this.getCart(userId);
 }

 async removeCartItem(userId: string, itemId: string) {
  const cart = await this.getOrCreateCart(userId);

  const item = await this.prisma.cartItem.findFirst({
   where: {
    id: itemId,
    cartId: cart.id,
   },
  });

  if (!item) {
   throw new NotFoundException('Cart item not found');
  }

  await this.prisma.cartItem.delete({
   where: { id: itemId },
  });

  return this.getCart(userId);
 }

 async clearCart(userId: string) {
  const cart = await this.getOrCreateCart(userId);

  await this.prisma.cartItem.deleteMany({
   where: { cartId: cart.id },
  });

  return { message: 'Cart cleared successfully' };
 }
}