import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface User {
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  shipping: { name: string; address: string; city: string; postalCode: string };
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
}

export interface Store {
  users: User[];
  carts: Record<string, CartItem[]>;
  orders: Order[];
}

@Injectable()
export class StoreService {
  private readonly dataPath = path.join(__dirname, '..', '..', 'store.json');

  read(): Store {
    if (!fs.existsSync(this.dataPath)) {
      return { users: [], carts: {}, orders: [] };
    }
    return JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
  }

  write(store: Store): void {
    fs.writeFileSync(this.dataPath, JSON.stringify(store, null, 2));
  }
}

