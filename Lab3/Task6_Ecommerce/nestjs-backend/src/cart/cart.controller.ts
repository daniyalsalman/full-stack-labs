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
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart() {
    return this.cartService.getCart();
  }

  @Post()
  addItem(@Body() addCartItemDto: AddCartItemDto) {
    return this.cartService.addItem(addCartItemDto.productId);
  }

  @Patch()
  updateItem(@Body() updateCartItemDto: UpdateCartItemDto) {
    return this.cartService.updateItem(
      updateCartItemDto.productId,
      updateCartItemDto.quantity,
    );
  }

  @Delete(':productId')
  removeItem(@Param('productId') productId: string) {
    return this.cartService.removeItem(productId);
  }
}
