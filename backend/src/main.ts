import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { APP_OPTIONS, configureApp, createHttpAdapter } from './app.setup';

const PORT = 8080;

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, createHttpAdapter(), APP_OPTIONS);
  configureApp(app);
  await app.listen(PORT);
}

void bootstrap();
