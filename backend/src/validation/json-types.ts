import 'reflect-metadata';

/**
 * How a request body field is read from JSON. Every field of a request DTO needs exactly one of
 * `@JsonString()`, `@JsonInteger()`, `@JsonBoolean()`, `@JsonEnum()` or `@JsonDate()`; a field without
 * one is silently left out of the request, so its value is always `null`.
 *
 * Reading happens before validation. A value of the wrong type stops the request with a single error
 * for that field ("has an invalid value", or "must be one of: ..." for enums) and no other checks run.
 * `null` and a missing field are read as `null`; whether that is allowed is up to the validation
 * decorators (`@NotNull()`, `@NotBlank()`).
 */
export type JsonReader = (value: unknown) => JsonReadResult;

export type JsonReadResult = { value: unknown } | { error: string };

const INVALID_VALUE = { error: 'has an invalid value' };
const JSON_FIELDS = Symbol('jsonFields');
const INT_MIN = -2147483648;
const INT_MAX = 2147483647;

/** Text. Numbers and booleans are accepted and turned into text. */
export function JsonString(): PropertyDecorator {
  return jsonField(readString);
}

/** A whole number in the 32-bit range. Decimals are cut to the whole part; numeric text is accepted. */
export function JsonInteger(): PropertyDecorator {
  return jsonField(readInteger);
}

/** `true` or `false`. The texts `"true"` and `"false"` are accepted; a number is `true` unless it is 0. */
export function JsonBoolean(): PropertyDecorator {
  return jsonField(readBoolean);
}

/** One of the values of a string enum. A number is taken as the position of the value in the enum. */
export function JsonEnum(enumType: Record<string, string>): PropertyDecorator {
  return jsonField(enumReader(Object.values(enumType)));
}

/** A calendar date, returned as `YYYY-MM-DD`. A date-time is accepted and cut to its date. */
export function JsonDate(): PropertyDecorator {
  return jsonField(readDate);
}

/** The fields of a request DTO with the reader of each one, in declaration order. */
export function jsonFieldsOf(type: object): Map<string, JsonReader> | undefined {
  return Reflect.getMetadata(JSON_FIELDS, type);
}

function jsonField(reader: JsonReader): PropertyDecorator {
  return (target, property) => {
    const fields = new Map(jsonFieldsOf(target.constructor) ?? []);
    fields.set(String(property), reader);
    Reflect.defineMetadata(JSON_FIELDS, fields, target.constructor);
  };
}

function readString(value: unknown): JsonReadResult {
  if (value == null) return { value: null };
  if (typeof value === 'string') return { value };
  if (typeof value === 'number' || typeof value === 'boolean') return { value: String(value) };
  return INVALID_VALUE;
}

function readInteger(value: unknown): JsonReadResult {
  if (value == null) return { value: null };
  if (typeof value === 'number') return toInteger(Math.trunc(value));
  if (typeof value === 'string') {
    const text = value.trim();
    if (text === '') return { value: null };
    return /^[+-]?\d+$/.test(text) ? toInteger(Number(text)) : INVALID_VALUE;
  }
  return INVALID_VALUE;
}

function toInteger(value: number): JsonReadResult {
  return value >= INT_MIN && value <= INT_MAX ? { value } : INVALID_VALUE;
}

function readBoolean(value: unknown): JsonReadResult {
  if (value == null) return { value: null };
  if (typeof value === 'boolean') return { value };
  if (typeof value === 'number')
    return Number.isInteger(value) ? { value: value !== 0 } : INVALID_VALUE;
  if (typeof value === 'string') {
    const text = value.trim().toLowerCase();
    if (text === '') return { value: null };
    if (text === 'true' || text === 'false') return { value: text === 'true' };
  }
  return INVALID_VALUE;
}

function enumReader(values: string[]): JsonReader {
  const notAllowed = { error: `must be one of: ${values.join(', ')}` };
  return (value) => {
    if (value == null) return { value: null };
    if (typeof value === 'string') {
      const text = value.trim();
      return values.includes(text) ? { value: text } : notAllowed;
    }
    if (typeof value === 'number') {
      return Number.isInteger(value) && value >= 0 && value < values.length
        ? { value: values[value] }
        : notAllowed;
    }
    return INVALID_VALUE;
  };
}

function readDate(value: unknown): JsonReadResult {
  if (value == null) return { value: null };
  if (typeof value === 'number' && Number.isInteger(value)) return dateFromEpochDay(value);
  if (Array.isArray(value)) return dateFromParts(value);
  if (typeof value !== 'string') return INVALID_VALUE;
  const text = value.trim();
  if (text === '') return { value: null };
  const match = /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?Z?)?$/.exec(text);
  return match
    ? dateFromParts([Number(match[1]), Number(match[2]), Number(match[3])])
    : INVALID_VALUE;
}

/** `[year, month, day]`, e.g. `[2026, 12, 15]`. */
function dateFromParts(parts: unknown[]): JsonReadResult {
  if (parts.length !== 3 || !parts.every(Number.isInteger)) return INVALID_VALUE;
  const [year, month, day] = parts as number[];
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  const valid =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return valid ? { value: formatDate(date) } : INVALID_VALUE;
}

/** Days since 1970-01-01. */
function dateFromEpochDay(days: number): JsonReadResult {
  const date = new Date(days * 86_400_000);
  return Number.isNaN(date.getTime()) ? INVALID_VALUE : { value: formatDate(date) };
}

/** ISO 8601 date; years after 9999 get a leading `+`. */
function formatDate(date: Date): string {
  const year = date.getUTCFullYear();
  const yearText = year > 9999 ? `+${year}` : String(year).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${yearText}-${month}-${day}`;
}
