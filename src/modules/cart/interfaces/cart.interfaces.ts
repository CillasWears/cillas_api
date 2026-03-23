import { ApiProperty } from '@nestjs/swagger';

// 1. Define ProductDetails FIRST
export class ProductDetails {
 @ApiProperty()
 name: string;

 @ApiProperty()
 slug: string;

 @ApiProperty()
 basePrice: number;
}

// 2. Define VariantDetails SECOND
export class VariantDetails {
 @ApiProperty()
 size: string;

 @ApiProperty()
 color: string;

 @ApiProperty()
 price: number;

 @ApiProperty()
 sku: string;
}

// 3. Define CartItem THIRD (now it can reference both ProductDetails and VariantDetails)
export class CartItem {
 @ApiProperty()
 id: string;

 @ApiProperty()
 productId: string;

 @ApiProperty()
 variantId: string;

 @ApiProperty()
 quantity: number;

 @ApiProperty({ type: () => ProductDetails })
 product: ProductDetails;

 @ApiProperty({ type: () => VariantDetails })
 variant: VariantDetails;
}

// 4. Define CartResponse LAST
export class CartResponse {
 @ApiProperty()
 id: string;

 @ApiProperty()
 userId: string;

 @ApiProperty()
 subtotal: number;

 @ApiProperty()
 itemCount: number;

 @ApiProperty({ type: () => [CartItem] })
 items: CartItem[];
}