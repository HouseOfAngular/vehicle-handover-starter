import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { AppModule } from '../src/app.module';
import { APP_OPTIONS, configureApp, createHttpAdapter } from '../src/app.setup';

/**
 * Starts the whole application with a fresh in-memory database (migrations and seed data included),
 * configured the same way as `main.ts`. Get a provider with `app.get(...)` to spy on it.
 */
export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = configureApp(
    moduleRef.createNestApplication(createHttpAdapter(), { ...APP_OPTIONS, logger: false }),
  );
  await app.init();
  return app;
}
