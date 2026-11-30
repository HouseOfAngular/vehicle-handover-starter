import {
  JsonBoolean,
  JsonDate,
  JsonEnum,
  JsonInteger,
  JsonString,
  jsonFieldsOf,
} from './json-types';

enum Color {
  RED = 'RED',
  GREEN = 'GREEN',
}

class Example {
  @JsonString() text!: string;
  @JsonInteger() count!: number;
  @JsonEnum(Color) color!: Color;
  @JsonDate() date!: string;
  @JsonBoolean() flag!: boolean;
}

const read = (field: keyof Example, value: unknown) => jsonFieldsOf(Example)!.get(field)!(value);
const INVALID = { error: 'has an invalid value' };

describe('JSON field readers', () => {
  it('lists the fields of a DTO in declaration order', () => {
    expect([...jsonFieldsOf(Example)!.keys()]).toEqual(['text', 'count', 'color', 'date', 'flag']);
  });

  it.each([
    ['text', null, { value: null }],
    ['text', 'abc', { value: 'abc' }],
    ['text', 12, { value: '12' }],
    ['text', true, { value: 'true' }],
    ['text', ['abc'], INVALID],
    ['count', 2020.7, { value: 2020 }],
    ['count', ' 1990 ', { value: 1990 }],
    ['count', '', { value: null }],
    ['count', '2020.5', INVALID],
    ['count', 2147483648, INVALID],
    ['count', true, INVALID],
    ['color', ' GREEN', { value: 'GREEN' }],
    ['color', 1, { value: 'GREEN' }],
    ['color', 'red', { error: 'must be one of: RED, GREEN' }],
    ['color', 2, { error: 'must be one of: RED, GREEN' }],
    ['color', {}, INVALID],
    ['date', '2026-12-15', { value: '2026-12-15' }],
    ['date', '2026-12-15T10:00:00Z', { value: '2026-12-15' }],
    ['date', '', { value: null }],
    ['date', '2026-02-30', INVALID],
    ['date', '15.12.2026', INVALID],
    ['date', [2026, 12, 15], { value: '2026-12-15' }],
    ['date', 0, { value: '1970-01-01' }],
    ['date', true, INVALID],
    ['flag', null, { value: null }],
    ['flag', true, { value: true }],
    ['flag', false, { value: false }],
    ['flag', ' TRUE ', { value: true }],
    ['flag', 'false', { value: false }],
    ['flag', '', { value: null }],
    ['flag', 0, { value: false }],
    ['flag', 1, { value: true }],
    ['flag', 'yes', INVALID],
    ['flag', 1.5, INVALID],
    ['flag', [true], INVALID],
  ] as const)('%s reads %j as %j', (field, value, expected) => {
    expect(read(field, value)).toEqual(expected);
  });
});
