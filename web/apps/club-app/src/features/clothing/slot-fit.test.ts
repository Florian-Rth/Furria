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
  const box = { widthMm: 300, heightMm: 100 };
  const capHeightMm = 70;

  it.each([
    {
      name: 'capitals are set so the cap height sits just below the text height',
      ink: { widthMm: 120, heightMm: 70 },
      box,
      textHeightMm: 50,
      size: 71.4,
    },
    {
      name: 'lowercase text keeps the size of capitals',
      ink: { widthMm: 110, heightMm: 52 },
      box,
      textHeightMm: 50,
      size: 71.4,
    },
    {
      name: 'a descender taller than the text height shrinks the text',
      ink: { widthMm: 120, heightMm: 90 },
      box,
      textHeightMm: 50,
      size: 55.533333,
    },
    {
      name: 'a long name shrinks to the area width',
      ink: { widthMm: 900, heightMm: 70 },
      box,
      textHeightMm: 50,
      size: 33.333333,
    },
    {
      name: 'a text height above the area is held to the area height',
      ink: { widthMm: 60, heightMm: 70 },
      box: { widthMm: 300, heightMm: 80 },
      textHeightMm: 200,
      size: 114.257143,
    },
    {
      name: 'without a text height the text fills the area',
      ink: { widthMm: 60, heightMm: 100 },
      box: { widthMm: 250, heightMm: 250 },
      textHeightMm: null,
      size: 245,
    },
  ])('$name', ({ ink, box: area, textHeightMm, size }) => {
    expect(slotFontSizeOf(ink, 100, area, textHeightMm, capHeightMm)).toBeCloseTo(size, 5);
  });

  it('names with and without an initial capital come out the same size', () => {
    const sizes = [
      { widthMm: 210, heightMm: 70 },
      { widthMm: 190, heightMm: 52 },
    ].map((ink) => slotFontSizeOf(ink, 100, box, 60, capHeightMm));

    expect(sizes[0]).toBeCloseTo(sizes[1] ?? 0, 6);
  });

  it('set ink never rises above the text height less the billing margin', () => {
    const ink = { widthMm: 140, heightMm: 96.3 };
    const size = slotFontSizeOf(ink, 100, box, 60, capHeightMm) ?? 0;

    expect((ink.heightMm * size) / 100).toBeLessThanOrEqual(59.98 + 1e-9);
  });

  it.each([
    { name: 'no ink', ink: { widthMm: 0, heightMm: 0 }, textHeightMm: 50, cap: 70 },
    { name: 'no text height', ink: { widthMm: 50, heightMm: 20 }, textHeightMm: 0, cap: 70 },
    { name: 'no cap height', ink: { widthMm: 50, heightMm: 20 }, textHeightMm: 50, cap: 0 },
    {
      name: 'a text height within the margin',
      ink: { widthMm: 50, heightMm: 20 },
      textHeightMm: 0.01,
      cap: 70,
    },
  ])('cannot set with $name', ({ ink, textHeightMm, cap }) => {
    expect(slotFontSizeOf(ink, 100, { widthMm: 300, heightMm: 80 }, textHeightMm, cap)).toBeNull();
  });
});
