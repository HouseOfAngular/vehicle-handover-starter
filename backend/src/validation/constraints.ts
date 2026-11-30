import { ValidateBy, ValidationOptions } from 'class-validator';

/**
 * Validation decorators for request DTOs. Each one passes for `null`, except `@NotNull()` and
 * `@NotBlank()`, so a field is optional unless one of those two is present.
 */

/** Not null and not only whitespace. */
export function NotBlank(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'notBlank',
      validator: {
        validate: (value) => value != null && (typeof value !== 'string' || value.trim() !== ''),
        defaultMessage: () => 'must not be blank',
      },
    },
    options,
  );
}

export function NotNull(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'notNull',
      validator: {
        validate: (value) => value != null,
        defaultMessage: () => 'must not be null',
      },
    },
    options,
  );
}

/** Text length between `min` (default 0) and `max`. */
export function Size(
  limits: { min?: number; max: number },
  options?: ValidationOptions,
): PropertyDecorator {
  const { min = 0, max } = limits;
  return ValidateBy(
    {
      name: 'size',
      validator: {
        validate: (value) =>
          value == null || (String(value).length >= min && String(value).length <= max),
        defaultMessage: () => `size must be between ${min} and ${max}`,
      },
    },
    options,
  );
}

/** The whole text matches `regexp`. */
export function Pattern(regexp: RegExp, options?: ValidationOptions): PropertyDecorator {
  const whole = new RegExp(`^(?:${regexp.source})$`, regexp.flags);
  return ValidateBy(
    {
      name: 'pattern',
      validator: {
        validate: (value) => value == null || whole.test(String(value)),
        defaultMessage: () => `must match "${regexp.source}"`,
      },
    },
    options,
  );
}
