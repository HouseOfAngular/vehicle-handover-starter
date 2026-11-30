import {
  ArgumentMetadata,
  ExecutionContext,
  Injectable,
  PipeTransform,
  UnsupportedMediaTypeException,
  createParamDecorator,
} from '@nestjs/common';
import { validate } from 'class-validator';
import type { Request } from 'express';

import { RequestValidationException } from '../error/request-validation.exception';
import { ValidationError } from '../error/validation-error';
import { jsonFieldsOf } from './json-types';

/** Media types read as JSON: `application/json` and `application/*+json`. */
export function isJsonMediaType(contentType: string | undefined): boolean {
  const mediaType = contentType?.split(';')[0].trim().toLowerCase() ?? '';
  return mediaType === 'application/json' || /^application\/[^/]+\+json$/.test(mediaType);
}

/**
 * The JSON request body. Use it with a request DTO type, e.g. `@RequestBody() request: VehicleRequest`:
 * {@link RequestBodyPipe} then reads and validates the body. A body that is not JSON is answered with 415.
 */
export const RequestBody = createParamDecorator(
  (_data: unknown, context: ExecutionContext): unknown => {
    const request = context.switchToHttp().getRequest<Request>();
    const contentType = request.headers['content-type'];
    if (!isJsonMediaType(contentType)) {
      throw new UnsupportedMediaTypeException(
        `Content-Type '${describeContentType(contentType)}' is not supported.`,
      );
    }
    return request.body;
  },
);

function describeContentType(contentType: string | undefined): string {
  if (!contentType) return 'application/octet-stream';
  return /;\s*charset=/i.test(contentType) ? contentType : `${contentType};charset=UTF-8`;
}

/**
 * Turns a JSON request body into an instance of the request DTO, in two steps:
 * 1. reads each field with its `@Json...()` reader; the first value of a wrong type is reported alone,
 * 2. runs the class-validator decorators and reports every broken rule.
 * Both steps end with a 400 "Validation failed" response listing the errors.
 */
@Injectable()
export class RequestBodyPipe implements PipeTransform {
  async transform(body: unknown, { metatype }: ArgumentMetadata): Promise<unknown> {
    const fields = metatype && jsonFieldsOf(metatype);
    if (!fields) {
      return body;
    }
    if (!isJsonObject(body)) {
      throw new RequestValidationException([
        { field: null, message: 'request body must be valid JSON' },
      ]);
    }
    const request = new (metatype as new () => Record<string, unknown>)();
    for (const field of fields.keys()) {
      request[field] = null;
    }
    for (const [field, value] of Object.entries(body)) {
      const read = fields.get(field);
      if (!read) continue;
      const result = read(value);
      if ('error' in result) {
        throw new RequestValidationException([{ field, message: result.error }]);
      }
      request[field] = result.value;
    }
    const errors = await validate(request);
    if (errors.length > 0) {
      throw new RequestValidationException(
        errors.flatMap(({ property, constraints }): ValidationError[] =>
          Object.values(constraints ?? {}).map((message) => ({ field: property, message })),
        ),
      );
    }
    return request;
  }
}

function isJsonObject(body: unknown): body is Record<string, unknown> {
  return typeof body === 'object' && body !== null && !Array.isArray(body);
}
