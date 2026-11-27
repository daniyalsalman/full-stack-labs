import { Module } from '@nestjs/common';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { StoreModule } from '../store/store.module';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [StoreModule, ProductsModule],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}

