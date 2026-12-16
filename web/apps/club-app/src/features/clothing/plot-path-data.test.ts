import { describe, expect, it } from 'vitest';
import { pathDataOf } from './plot-path-data';

describe('pathDataOf', () => {
  it.each([
    {
      name: 'a coordinate a hair above a whole number stays a number',
      commands: [
        { type: 'M' as const, x: 110.00000000000001, y: 0 },
        { type: 'L' as const, x: 82.6, y: 72.50000000000001 },
      ],
      expected: 'M110 0L82.6 72.5',
    },
    {
      name: 'curves round every point to thousandths',
      commands: [
        { type: 'M' as const, x: 0, y: 0 },
        { type: 'Q' as const, x1: 1.23456, y1: -2.5, x: 3, y: 4.0004 },
        {
          type: 'C' as const,
          x1: 1,
          y1: 2,
          x2: -3.33333,
          y2: 4,
          x: 5.9999,
          y: 6,
        },
        { type: 'Z' as const },
      ],
      expected: 'M0 0Q1.235-2.5 3 4C1 2-3.333 4 6 6Z',
    },
    {
      name: 'a rounded negative zero is written as zero',
      commands: [{ type: 'M' as const, x: -0.0001, y: 2 }],
      expected: 'M0 2',
    },
    {
      name: 'a tiny negative after the first point keeps its separator',
      commands: [
        { type: 'L' as const, x: 5, y: -0.0001 },
        { type: 'Q' as const, x1: 1, y1: 2, x: -0.0004, y: 3 },
      ],
      expected: 'L5 0Q1 2 0 3',
    },
  ])('$name', ({ commands, expected }) => {
    expect(pathDataOf(commands)).toBe(expected);
  });
});
