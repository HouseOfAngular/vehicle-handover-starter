import { BadRequestException } from '@nestjs/common';

import { ParseIdPipe } from './parse-id.pipe';

describe('ParseIdPipe', () => {
  const pipe = new ParseIdPipe();
  const parse = (value: string) => pipe.transform(value, { type: 'param', data: 'id' });

  it.each([
    ['42', 42],
    ['+2', 2],
    ['002', 2],
    ['-1', -1],
    ['0x2', 2],
    ['#10', 16],
  ])('reads %s as %d', (value, expected) => {
    expect(parse(value)).toBe(expected);
  });

  it.each(['abc', '1.5', '', '9223372036854775808'])('rejects %j with BadRequest', (value) => {
    expect(() => parse(value)).toThrow(
      new BadRequestException(`Failed to convert 'id' with value: '${value}'`),
    );
  });
});
