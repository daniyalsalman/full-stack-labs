import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const CART_ID = 'default';

export interface CartItem {
  productId: string;
  quantity: number;
}

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureCart() {
    await this.prisma.cart.upsert({
      where: { id: CART_ID },
      update: {},
      create: { id: CART_ID },
    });
  }

  private async items(): Promise<CartItem[]> {
    const cart = await this.prisma.cart.findUnique({
      where: { id: CART_ID },
      include: { items: { orderBy: { productId: 'asc' } } },
    });
    return (cart?.items || []).map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  }

  async getCart(): Promise<CartItem[]> {
    return this.items();
  }

  async addItem(productId: string): Promise<CartItem[]> {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.ensureCart();

    const existing = await this.prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: CART_ID, productId } },
    });

    if (existing) {
      await this.prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + 1 },
      });
    } else {
      await this.prisma.cartItem.create({
        data: { cartId: CART_ID, productId, quantity: 1 },
      });
    }

    return this.items();
  }

  async updateItem(productId: string, quantity: number): Promise<CartItem[]> {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('Quantity must be a positive integer');
    }

    const item = await this.prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: CART_ID, productId } },
    });

    if (!item) {
      throw new NotFoundException('Cart item not found');
    }

    await this.prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity },
    });

    return this.items();
  }

  async removeItem(productId: string): Promise<CartItem[]> {
    await this.prisma.cartItem.deleteMany({
      where: { cartId: CART_ID, productId },
    });
    return this.items();
  }
}
