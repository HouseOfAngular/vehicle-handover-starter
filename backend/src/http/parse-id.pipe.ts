import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const LONG_MIN = -(2n ** 63n);
const LONG_MAX = 2n ** 63n - 1n;

/**
 * Reads a numeric id from the path, e.g. `@Param('id', ParseIdPipe) id: number`.
 * Accepts a decimal number with an optional sign, or a hexadecimal one with `0x` or `#`.
 * Anything else is answered with 400.
 */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string, { data }: ArgumentMetadata): number {
    const id = parseId(value);
    if (id === undefined) {
      throw new BadRequestException(`Failed to convert '${data}' with value: '${value}'`);
    }
    return id;
  }
}

function parseId(value: string): number | undefined {
  const match = /^([+-]?)(?:(0[xX]|#)([0-9a-fA-F]+)|(\d+))$/.exec(value.replace(/\s/g, ''));
  if (!match) return undefined;
  const [, sign, hexPrefix, hexDigits, decimalDigits] = match;
  const magnitude = hexPrefix ? BigInt(`0x${hexDigits}`) : BigInt(decimalDigits);
  const id = sign === '-' ? -magnitude : magnitude;
  return id >= LONG_MIN && id <= LONG_MAX ? Number(id) : undefined;
}
