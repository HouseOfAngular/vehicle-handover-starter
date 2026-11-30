import { RequestValidationException } from './request-validation.exception';

describe('RequestValidationException', () => {
  it('lists errors of the whole request (null field) before field errors', () => {
    const exception = new RequestValidationException([
      { field: 'name', message: 'must not be blank' },
      { field: null, message: 'is not consistent' },
    ]);

    expect(exception.getStatus()).toBe(400);
    expect(exception.message).toBe('Validation failed');
    expect(exception.errors).toEqual([
      { field: null, message: 'is not consistent' },
      { field: 'name', message: 'must not be blank' },
    ]);
  });
});
