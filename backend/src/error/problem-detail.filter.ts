import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'node:http';
import { QueryFailedError } from 'typeorm';

import { RequestValidationException } from './request-validation.exception';
import { ValidationError } from './validation-error';

/** Error response body (RFC 9457 problem detail), sent with the `application/problem+json` content type. */
export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance: string;
  errors?: ValidationError[];
}

/**
 * Turns every error into a problem detail response:
 * - `RequestValidationException` → 400 with `detail: "Validation failed"` and the `errors` list,
 * - any `HttpException` (`NotFoundException`, `ConflictException`, ...) → its status, the message as `detail`,
 * - a database constraint violation → 409,
 * - a path no controller handles → 404, or 405 with an `Allow` header when the path exists for other methods,
 * - anything else → 500.
 */
@Catch()
export class ProblemDetailFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const request = host.switchToHttp().getRequest<Request>();
    const response = host.switchToHttp().getResponse<Response>();
    const problem = this.toProblem(exception, request, response);
    response.status(problem.status).type('application/problem+json').send(JSON.stringify(problem));
  }

  private toProblem(exception: unknown, request: Request, response: Response): ProblemDetail {
    if (exception instanceof RequestValidationException) {
      return {
        ...problem(HttpStatus.BAD_REQUEST, 'Validation failed', request),
        errors: exception.errors,
      };
    }
    // Nest throws NotFoundException for a request no route matched; a matched route sets `request.route`.
    if (exception instanceof NotFoundException && !request.route) {
      return this.noRouteProblem(request, response);
    }
    if (exception instanceof HttpException) {
      return problem(exception.getStatus(), exception.message, request);
    }
    // Safety net for races only: uniqueness rules are checked by the services.
    if (exception instanceof QueryFailedError && isConstraintViolation(exception)) {
      return problem(HttpStatus.CONFLICT, 'Request conflicts with existing data', request);
    }
    this.logger.error(exception instanceof Error ? exception.stack : exception);
    return problem(HttpStatus.INTERNAL_SERVER_ERROR, undefined, request);
  }

  private noRouteProblem(request: Request, response: Response): ProblemDetail {
    const allowed = this.allowedMethods(request.path);
    if (allowed.length > 0) {
      response.setHeader('Allow', allowed.join(', '));
      return problem(
        HttpStatus.METHOD_NOT_ALLOWED,
        `Method '${request.method}' is not supported.`,
        request,
      );
    }
    const resource = request.path.replace(/^\/+|\/+$/g, '');
    return problem(HttpStatus.NOT_FOUND, `No static resource ${resource}.`, request);
  }

  /** Methods of the routes that match `path`, e.g. `["GET", "PUT", "DELETE"]`. */
  private allowedMethods(path: string): string[] {
    const app = this.httpAdapterHost.httpAdapter.getInstance();
    const layers: RouteLayer[] = app.router?.stack ?? [];
    const methods = layers
      .filter((layer) => layer.route && layer.match(path))
      .flatMap((layer) => Object.keys(layer.route!.methods))
      .filter((method) => method !== 'head' && method !== '_all')
      .map((method) => method.toUpperCase());
    return [...new Set(methods)];
  }
}

interface RouteLayer {
  route?: { methods: Record<string, boolean> };
  match(path: string): unknown;
}

function problem(status: number, detail: string | undefined, request: Request): ProblemDetail {
  return {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    ...(detail === undefined ? {} : { detail }),
    instance: request.path,
  };
}

function isConstraintViolation(error: QueryFailedError): boolean {
  const code = (error.driverError as { code?: unknown } | undefined)?.code;
  return typeof code === 'string' && code.startsWith('SQLITE_CONSTRAINT');
}
