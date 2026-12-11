import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
  const frontendIndex = path.join(frontendDist, 'index.html');
  const hasFrontendBuild = fs.existsSync(frontendIndex);

  if (hasFrontendBuild) {
    app.useStaticAssets(frontendDist, { index: false });
    app.use((request: Request, response: Response, next: NextFunction) => {
      if (request.method !== 'GET') {
        next();
        return;
      }
      if (request.path.startsWith('/api')) {
        next();
        return;
      }
      if (path.extname(request.path)) {
        next();
        return;
      }
      response.sendFile(frontendIndex, (error) => {
        if (error) {
          next(error);
        }
      });
    });
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`ShopEase NestJS running at http://localhost:${port}`);
  if (hasFrontendBuild) {
    console.log(`Serving the React frontend from ${frontendDist}`);
  } else {
    console.log(
      'Frontend build not found. Run "npm install" and "npm run build" in frontend/ to serve it from NestJS.',
    );
  }
}
bootstrap();
