import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CheckoutService } from './checkout.service';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  placeOrder(@Body() body: { name: string; address: string; city: string; postalCode: string }) {
    return this.checkoutService.placeOrder(body);
  }
}
