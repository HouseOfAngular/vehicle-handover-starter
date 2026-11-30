import { ValidateBy, ValidationOptions } from 'class-validator';

export const MIN_PRODUCTION_YEAR = 1990;

/** Between 1990 and next year. `null` passes: combine with `@NotNull()`. */
export function ProductionYear(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'productionYear',
      validator: {
        validate: (value) =>
          value == null ||
          (typeof value === 'number' &&
            value >= MIN_PRODUCTION_YEAR &&
            value <= new Date().getFullYear() + 1),
        defaultMessage: () => 'must be between 1990 and next year',
      },
    },
    options,
  );
}
