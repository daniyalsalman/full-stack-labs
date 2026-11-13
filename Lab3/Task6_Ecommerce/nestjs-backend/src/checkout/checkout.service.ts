import { Injectable, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { StoreService } from '../store/store.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly store: StoreService,
    private readonly productsService: ProductsService,
  ) {}

  placeOrder(body: { name: string; address: string; city: string; postalCode: string }): { message: string; orderId: string } {
    const { name, address, city, postalCode } = body;

    if (!name || !address || !city || !postalCode) {
      throw new BadRequestException('Complete all shipping details');
    }

    const store = this.store.read();
    const cart = store.carts.default || [];

    if (!cart.length) {
      throw new BadRequestException('Your cart is empty');
    }

    const allProducts = this.productsService.findAll();
    const items = cart.map((item) => {
      const product = allProducts.find((p) => p.id === item.productId);
      return { ...product, quantity: item.quantity };
    });

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const order = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      shipping: { name, address, city, postalCode },
      items,
      subtotal: Number(subtotal.toFixed(2)),
      shippingCost: 5,
      total: Number((subtotal + 5).toFixed(2)),
    };

    store.orders.push(order);
    store.carts.default = [];
    this.store.write(store);

    return { message: 'Order placed', orderId: order.id };
  }
}
