import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { StoreService, CartItem } from '../store/store.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class CartService {
  constructor(
    private readonly store: StoreService,
    private readonly productsService: ProductsService,
  ) {}

  getCart(): CartItem[] {
    const store = this.store.read();
    return store.carts.default || [];
  }

  addItem(productId: string): CartItem[] {
    const product = this.productsService.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const store = this.store.read();
    const cart = store.carts.default || [];
    const existing = cart.find((item) => item.productId === productId);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ productId, quantity: 1 });
    }

    store.carts.default = cart;
    this.store.write(store);
    return cart;
  }

  updateItem(productId: string, quantity: number): CartItem[] {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('Quantity must be a positive integer');
    }

    const store = this.store.read();
    const cart = store.carts.default || [];
    const item = cart.find((entry) => entry.productId === productId);

    if (!item) {
      throw new NotFoundException('Cart item not found');
    }

    item.quantity = quantity;
    this.store.write(store);
    return store.carts.default;
  }

  removeItem(productId: string): CartItem[] {
    const store = this.store.read();
    store.carts.default = (store.carts.default || []).filter(
      (item) => item.productId !== productId,
    );
    this.store.write(store);
    return store.carts.default;
  }
}
