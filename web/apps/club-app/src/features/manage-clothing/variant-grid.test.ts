import { describe, expect, it } from 'vitest';
import {
  cellStateOf,
  gridOf,
  variantsBodyOf,
  withCellCycled,
  withColour,
  withoutColour,
  withoutSize,
  withSize,
  withSizeSurcharge,
} from './variant-grid';

const saved = gridOf([
  {
    clothingVariantId: 1,
    colourName: 'Schwarz',
    colourHex: '#111111',
    size: 'M',
    surchargeCents: 0,
    isActive: true,
    isReferenced: true,
  },
  {
    clothingVariantId: 2,
    colourName: 'Schwarz',
    colourHex: '#111111',
    size: 'XXL',
    surchargeCents: 300,
    isActive: true,
    isReferenced: false,
  },
]);

describe('withColour', () => {
  it('offers a new colour in every size at that size surcharge', () => {
    const grid = withColour(saved, { name: 'Rot', hex: '#E11D2A' });

    expect(variantsBodyOf(grid)).toEqual([
      {
        clothingVariantId: 1,
        colourName: 'Schwarz',
        colourHex: '#111111',
        size: 'M',
        surchargeCents: 0,
        isActive: true,
      },
      {
        clothingVariantId: 2,
        colourName: 'Schwarz',
        colourHex: '#111111',
        size: 'XXL',
        surchargeCents: 300,
        isActive: true,
      },
      {
        clothingVariantId: null,
        colourName: 'Rot',
        colourHex: '#E11D2A',
        size: 'M',
        surchargeCents: 0,
        isActive: true,
      },
      {
        clothingVariantId: null,
        colourName: 'Rot',
        colourHex: '#E11D2A',
        size: 'XXL',
        surchargeCents: 300,
        isActive: true,
      },
    ]);
  });

  it.each(['schwarz', '  ', ''])('ignores the duplicate or blank colour %j', (name) => {
    expect(withColour(saved, { name, hex: '#000000' })).toBe(saved);
  });
});

describe('withSize', () => {
  it('adds the size to every colour', () => {
    const grid = withSize(saved, ' L ');

    expect(variantsBodyOf(grid).map((variant) => variant.size)).toEqual(['M', 'XXL', 'L']);
  });
});

describe('withoutColour and withoutSize', () => {
  it('keeps a colour that an order references', () => {
    expect(withoutColour(saved, 'Schwarz')).toBe(saved);
  });

  it('keeps a size that an order references', () => {
    expect(withoutSize(saved, 'M')).toBe(saved);
  });

  it('drops a size nothing references', () => {
    expect(variantsBodyOf(withoutSize(saved, 'XXL')).map((variant) => variant.size)).toEqual(['M']);
  });
});

describe('withCellCycled', () => {
  it.each([
    { size: 'M', steps: 1, state: 'inactive' },
    { size: 'M', steps: 2, state: 'active' },
    { size: 'XXL', steps: 1, state: 'inactive' },
    { size: 'XXL', steps: 2, state: 'absent' },
    { size: 'XXL', steps: 3, state: 'active' },
  ] as const)('turns $size into $state after $steps taps', ({ size, steps, state }) => {
    const grid = Array.from({ length: steps }).reduce(
      (current: typeof saved) => withCellCycled(current, 'Schwarz', size),
      saved,
    );

    expect(cellStateOf(grid, 'Schwarz', size)).toBe(state);
  });

  it('drops a fresh cell on its first tap', () => {
    const added = withSize(saved, 'S');

    expect(cellStateOf(withCellCycled(added, 'Schwarz', 'S'), 'Schwarz', 'S')).toBe('absent');
  });
});

describe('withSizeSurcharge', () => {
  it('sets the surcharge of every colour in that size', () => {
    const grid = withSizeSurcharge(withColour(saved, { name: 'Rot', hex: '#E11D2A' }), 'M', 150);

    expect(
      variantsBodyOf(grid)
        .filter((variant) => variant.size === 'M')
        .map((variant) => variant.surchargeCents),
    ).toEqual([150, 150]);
  });

  it('keeps a surcharge set before the size has any colour', () => {
    const sized = withSizeSurcharge(withSize(gridOf([]), 'XL'), 'XL', 500);
    const grid = withColour(sized, { name: 'Rot', hex: '#E11D2A' });

    expect(variantsBodyOf(grid).map((variant) => variant.surchargeCents)).toEqual([500]);
  });
});
