import { Module } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { StoreModule } from '../store/store.module';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [StoreModule, ProductsModule],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}

