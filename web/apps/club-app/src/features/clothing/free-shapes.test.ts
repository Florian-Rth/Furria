import { describe, expect, it } from 'vitest';
import { shapeOutlineOf } from './free-shapes';

const COMMANDS = /[A-Za-z]/g;
const NUMBERS = /-?\d+(?:\.\d+)?/g;
const PAIR = 2;

const coordinatesOf = (pathData: string): { xs: number[]; ys: number[] } => {
  const numbers = (pathData.match(NUMBERS) ?? []).map(Number);

  return {
    xs: numbers.filter((_, index) => index % PAIR === 0),
    ys: numbers.filter((_, index) => index % PAIR === 1),
  };
};

describe('shapeOutlineOf', () => {
  it.each(['rectangle', 'circle', 'star', 'heart'] as const)(
    'cuts the %s with lines and cubic curves only',
    (shape) => {
      const commands = new Set(shapeOutlineOf(shape).pathData.match(COMMANDS));

      expect([...commands].every((command) => ['M', 'L', 'C', 'Z'].includes(command))).toBe(true);
    },
  );

  it.each(['rectangle', 'circle', 'star', 'heart'] as const)(
    'spans the %s exactly over its box',
    (shape) => {
      const outline = shapeOutlineOf(shape);
      const { xs, ys } = coordinatesOf(outline.pathData);

      expect({
        left: Math.min(...xs),
        top: Math.min(...ys),
        right: Math.max(...xs),
        bottom: Math.max(...ys),
      }).toEqual({
        left: expect.closeTo(0, 2),
        top: expect.closeTo(0, 2),
        right: expect.closeTo(outline.widthMm, 2),
        bottom: expect.closeTo(outline.heightMm, 2),
      });
    },
  );
});
