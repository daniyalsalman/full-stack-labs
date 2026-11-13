import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart() {
    return this.cartService.getCart();
  }

  @Post()
  addItem(@Body() body: { productId: string }) {
    return this.cartService.addItem(body.productId);
  }

  @Patch()
  updateItem(@Body() body: { productId: string; quantity: number }) {
    return this.cartService.updateItem(body.productId, body.quantity);
  }

  @Delete(':productId')
  removeItem(@Param('productId') productId: string) {
    return this.cartService.removeItem(productId);
  }
}
