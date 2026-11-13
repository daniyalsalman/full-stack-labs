import { Module } from '@nestjs/common';
import { StoreService } from './store/store.service';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { CheckoutModule } from './checkout/checkout.module';

@Module({
  imports: [AuthModule, ProductsModule, CartModule, CheckoutModule],
  providers: [StoreService],
  exports: [StoreService],
})
export class AppModule {}

