import { describe, expect, it } from 'vitest';
import { isDesignRefusal } from './design-refusal';

describe('isDesignRefusal', () => {
  it.each([
    { name: 'a design the server cannot find', status: 404, fields: [], expected: true },
    {
      name: 'a design that breaks a rule',
      status: 422,
      fields: [{ field: 'request', message: 'x' }],
      expected: true,
    },
    {
      name: 'a template that is no longer offered',
      status: 409,
      fields: [{ field: 'conflict', message: 'x' }],
      expected: true,
    },
    {
      name: 'a changed print price',
      status: 409,
      fields: [{ field: 'printPriceChanged', message: 'x' }],
      expected: false,
    },
    {
      name: 'a malformed order line',
      status: 422,
      fields: [{ field: 'items[0].quantity', message: 'x' }],
      expected: false,
    },
    { name: 'an unreachable server', status: null, fields: [], expected: false },
  ])('$name: $expected', ({ status, fields, expected }) => {
    expect(isDesignRefusal(status, fields)).toBe(expected);
  });
});
