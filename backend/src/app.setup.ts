import { INestApplication } from '@nestjs/common';
import { NestApplicationOptions } from '@nestjs/common/interfaces/nest-application-options.interface';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { NextFunction, Request, Response } from 'express';

import { isJsonMediaType } from './validation/request-body';

/**
 * HTTP setup shared by `main.ts` and the e2e tests:
 *
 *     const app = await NestFactory.create(AppModule, createHttpAdapter(), APP_OPTIONS);
 *     configureApp(app);
 */
export const APP_OPTIONS: NestApplicationOptions = { bodyParser: false };

/** Paths are matched exactly: case-sensitive and without an optional trailing slash. */
export function createHttpAdapter(): ExpressAdapter {
  const server = express();
  server.set('case sensitive routing', true);
  server.set('strict routing', true);
  server.set('etag', false);
  server.disable('x-powered-by');
  return new ExpressAdapter(server);
}

export function configureApp<T extends INestApplication>(app: T): T {
  app.setGlobalPrefix('api');
  app.use(jsonBodyParser());
  return app;
}

/**
 * Parses JSON bodies. A missing body or one that is not valid JSON is left unset instead of
 * failing here, so that `RequestBodyPipe` answers it with the usual 400 "Validation failed" response.
 */
function jsonBodyParser() {
  const emptyBodies = new WeakSet<Request>();
  const parse = express.json({
    type: (request) => isJsonMediaType(request.headers['content-type']),
    verify: (request, _response, body) => {
      if (body.length === 0) emptyBodies.add(request as Request);
    },
  });
  return (request: Request, response: Response, next: NextFunction) =>
    parse(request, response, (error?: { type?: string }) => {
      if (error?.type === 'entity.parse.failed' || emptyBodies.has(request)) {
        request.body = undefined;
        return next();
      }
      next(error);
    });
}
