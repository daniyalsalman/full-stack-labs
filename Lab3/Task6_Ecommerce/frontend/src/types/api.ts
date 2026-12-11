export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartLine extends CartItem {
  product: Product;
  lineTotal: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  name: string;
}

export interface MessageResponse {
  message: string;
}

export interface CheckoutPayload {
  name: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface CheckoutResponse {
  message: string;
  orderId: string;
}

export interface OrderSnapshotLine {
  id: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderSnapshot {
  orderId: string;
  createdAt: string;
  shipping: CheckoutPayload;
  items: OrderSnapshotLine[];
  subtotal: number;
  shippingCost: number;
  total: number;
}
