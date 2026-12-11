import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface Product {
  id: string;
  name: string;
  price: number;
}

const CATALOG: Product[] = [
  { id: 'headphones', name: 'Wireless Headphones', price: 59.99 },
  { id: 'watch', name: 'Smart Watch', price: 89.99 },
  { id: 'shoes', name: 'Running Shoes', price: 74.99 },
  { id: 'backpack', name: 'Backpack', price: 45 },
  { id: 'sunglasses', name: 'Sunglasses', price: 29.99 },
  { id: 'lamp', name: 'Desk Lamp', price: 22.5 },
];

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    for (const product of CATALOG) {
      await this.prisma.product.upsert({
        where: { id: product.id },
        update: { name: product.name, price: product.price },
        create: product,
      });
    }

    await this.prisma.cart.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });
  }

  async findAll(): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      orderBy: { name: 'asc' },
    });
    return products.map((product) => ({
      id: product.id,
      name: product.name,
      price: Number(product.price),
    }));
  }

  async findById(id: string): Promise<Product | undefined> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      return undefined;
    }
    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
    };
  }
}
