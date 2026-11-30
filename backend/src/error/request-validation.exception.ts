import { BadRequestException } from '@nestjs/common';

import { ValidationError, sortValidationErrors } from './validation-error';

/** A request body that cannot be read or breaks a validation rule. Answered with 400 "Validation failed". */
export class RequestValidationException extends BadRequestException {
  readonly errors: ValidationError[];

  constructor(errors: ValidationError[]) {
    super('Validation failed');
    this.errors = sortValidationErrors(errors);
  }
}
