import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CheckoutDto } from './dto/checkout.dto';

const CART_ID = 'default';

@Injectable()
export class CheckoutService {
  constructor(private readonly prisma: PrismaService) {}

  async placeOrder(body: CheckoutDto): Promise<{ message: string; orderId: string }> {
    const { name, address, city, postalCode } = body;

    if (!name || !address || !city || !postalCode) {
      throw new BadRequestException('Complete all shipping details');
    }

    const cart = await this.prisma.cart.findUnique({
      where: { id: CART_ID },
      include: { items: { include: { product: true } } },
    });
    const cartItems = cart?.items || [];

    if (!cartItems.length) {
      throw new BadRequestException('Your cart is empty');
    }

    const lines = cartItems.map((item) => ({
      productId: item.productId,
      name: item.product.name,
      price: Number(item.product.price),
      quantity: item.quantity,
    }));

    const subtotal = Number(
      lines.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2),
    );
    const shippingCost = 5;
    const total = Number((subtotal + shippingCost).toFixed(2));

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          name,
          address,
          city,
          postalCode,
          subtotal,
          shippingCost,
          total,
          items: {
            create: lines.map((line) => ({
              productId: line.productId,
              name: line.name,
              price: line.price,
              quantity: line.quantity,
            })),
          },
        },
      });

      await tx.cartItem.deleteMany({
        where: { cartId: CART_ID },
      });

      return created;
    });

    return { message: 'Order placed', orderId: order.id };
  }
}
