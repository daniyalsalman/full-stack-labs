import { Injectable } from '@nestjs/common';

export interface Product {
  id: string;
  name: string;
  price: number;
}

@Injectable()
export class ProductsService {
  private readonly products: Product[] = [
    { id: 'headphones', name: 'Wireless Headphones', price: 59.99 },
    { id: 'watch', name: 'Smart Watch', price: 89.99 },
    { id: 'shoes', name: 'Running Shoes', price: 74.99 },
    { id: 'backpack', name: 'Backpack', price: 45 },
    { id: 'sunglasses', name: 'Sunglasses', price: 29.99 },
    { id: 'lamp', name: 'Desk Lamp', price: 22.5 },
  ];

  findAll(): Product[] {
    return this.products;
  }

  findById(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }
}

