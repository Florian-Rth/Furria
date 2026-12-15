import { describe, expect, it } from 'vitest';
import { centredOffsetOf, fittedFontSizeOf } from './slot-fit';

describe('fittedFontSizeOf', () => {
  it.each([
    {
      name: 'a wide name is bounded by the slot width',
      ink: { widthMm: 400, heightMm: 70 },
      box: { widthMm: 300, heightMm: 80 },
      size: 73.5,
    },
    {
      name: 'a short number is bounded by the slot height',
      ink: { widthMm: 60, heightMm: 100 },
      box: { widthMm: 250, heightMm: 250 },
      size: 245,
    },
    {
      name: 'text already the slot size keeps a small margin',
      ink: { widthMm: 300, heightMm: 80 },
      box: { widthMm: 300, heightMm: 80 },
      size: 98,
    },
  ])('$name', ({ ink, box, size }) => {
    expect(fittedFontSizeOf(ink, 100, box)).toBeCloseTo(size, 6);
  });

  it.each([
    { name: 'no ink', ink: { widthMm: 0, heightMm: 0 }, box: { widthMm: 300, heightMm: 80 } },
    { name: 'no slot', ink: { widthMm: 50, heightMm: 20 }, box: { widthMm: 0, heightMm: 80 } },
  ])('cannot fit with $name', ({ ink, box }) => {
    expect(fittedFontSizeOf(ink, 100, box)).toBeNull();
  });

  it('fitted ink never leaves the slot', () => {
    const ink = { widthMm: 512.3, heightMm: 71.9 };
    const box = { widthMm: 287, heightMm: 93 };
    const size = fittedFontSizeOf(ink, 100, box) ?? 0;
    const scale = size / 100;

    expect(ink.widthMm * scale).toBeLessThanOrEqual(box.widthMm);
    expect(ink.heightMm * scale).toBeLessThanOrEqual(box.heightMm);
  });
});

describe('centredOffsetOf', () => {
  it('centres the ink in its slot', () => {
    expect(centredOffsetOf({ widthMm: 200, heightMm: 60 }, { widthMm: 300, heightMm: 80 })).toEqual(
      { xMm: 50, yMm: 10 },
    );
  });
});
