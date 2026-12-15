import { describe, expect, it } from 'vitest';
import { centredOffsetOf, fittedFontSizeOf, slotFontSizeOf } from './slot-fit';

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

describe('slotFontSizeOf', () => {
  it.each([
    {
      name: 'a short name is set at the text height',
      ink: { widthMm: 120, heightMm: 70 },
      box: { widthMm: 300, heightMm: 100 },
      textHeightMm: 50,
      size: 71.4,
    },
    {
      name: 'a long name shrinks to the slot width',
      ink: { widthMm: 900, heightMm: 70 },
      box: { widthMm: 300, heightMm: 100 },
      textHeightMm: 50,
      size: 32.666667,
    },
    {
      name: 'a text height above the slot is held to the slot height',
      ink: { widthMm: 60, heightMm: 100 },
      box: { widthMm: 300, heightMm: 80 },
      textHeightMm: 200,
      size: 79.98,
    },
    {
      name: 'without a text height the text fills the slot',
      ink: { widthMm: 60, heightMm: 100 },
      box: { widthMm: 250, heightMm: 250 },
      textHeightMm: null,
      size: 245,
    },
  ])('$name', ({ ink, box, textHeightMm, size }) => {
    expect(slotFontSizeOf(ink, 100, box, textHeightMm)).toBeCloseTo(size, 5);
  });

  it('names of different lengths end at the same ink height, just below the text height', () => {
    const box = { widthMm: 300, heightMm: 100 };
    const heights = [
      { widthMm: 80, heightMm: 70 },
      { widthMm: 210, heightMm: 70 },
    ].map((ink) => (ink.heightMm * (slotFontSizeOf(ink, 100, box, 60) ?? 0)) / 100);

    expect(heights[0]).toBeCloseTo(59.98, 6);
    expect(heights[1]).toBeCloseTo(59.98, 6);
  });

  it.each([
    { name: 'no ink', ink: { widthMm: 0, heightMm: 0 }, textHeightMm: 50 },
    { name: 'no text height', ink: { widthMm: 50, heightMm: 20 }, textHeightMm: 0 },
  ])('cannot set with $name', ({ ink, textHeightMm }) => {
    expect(slotFontSizeOf(ink, 100, { widthMm: 300, heightMm: 80 }, textHeightMm)).toBeNull();
  });
});
