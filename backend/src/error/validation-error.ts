/** One entry of the `errors` list in a 400 response. `field` is null for errors of the whole request body. */
export interface ValidationError {
  field: string | null;
  message: string;
}

/**
 * Orders errors the way clients see them: errors without a field first, then by field name and
 * message, so the response does not depend on the order in which the checks ran.
 */
export function sortValidationErrors(errors: ValidationError[]): ValidationError[] {
  return [...errors].sort(
    (a, b) => compareNullsFirst(a.field, b.field) || compareNullsFirst(a.message, b.message),
  );
}

function compareNullsFirst(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  return a < b ? -1 : 1;
}
