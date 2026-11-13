import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT || 3000);
  console.log(`ShopEase NestJS running at http://localhost:${process.env.PORT || 3000}`);
}
bootstrap();

