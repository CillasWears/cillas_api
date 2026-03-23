export class OrderCreatedEvent {
 public readonly orderId: string;
 public readonly userId: string;
 public readonly email: string;
 public readonly firstName: string;
 public readonly totalAmount: number;
 public readonly items: {
  productName: string;
  variantSku: string;
  quantity: number;
  unitPrice: number;
 }[];

 public readonly shippingAddress: {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
 };

 constructor(data: {
  orderId: string;
  userId: string;
  email: string;
  firstName: string;
  totalAmount: number;
  items: {
   productName: string;
   variantSku: string;
   quantity: number;
   unitPrice: number;
  }[];
  shippingAddress: {
   street: string;
   city: string;
   state: string;
   country: string;
   postalCode?: string;
  };
 }) {
  Object.assign(this, data);
 }
}