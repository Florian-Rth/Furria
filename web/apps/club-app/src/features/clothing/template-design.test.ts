import { describe, expect, it } from 'vitest';
import type { ClothingDesignData, ClothingDesignLayer } from './design-schemas';
import type { PrintArea, PrintPlacement } from './print-schemas';
import { slotFillsOf, slotTextOf } from './template-design';

describe('slotTextOf', () => {
  it.each([
    {
      name: 'a number slot keeps digits only',
      slot: {
        placement: 'backTop',
        element: 'number',
        maxChars: null,
        fontKey: 'block',
        plotFoilId: 1,
        textHeightMm: 60,
      },
      typed: 'Nr. 1a1',
      text: '11',
    },
    {
      name: 'a name slot is cut at its character limit',
      slot: {
        placement: 'backTop',
        element: 'text',
        maxChars: 4,
        fontKey: 'block',
        plotFoilId: 1,
        textHeightMm: 60,
      },
      typed: 'Hoffmann',
      text: 'Hoff',
    },
    {
      name: 'a number slot cuts after dropping the letters',
      slot: {
        placement: 'backTop',
        element: 'number',
        maxChars: 2,
        fontKey: 'block',
        plotFoilId: 1,
        textHeightMm: 60,
      },
      typed: 'a1b2c3',
      text: '12',
    },
    {
      name: 'a name slot without a limit keeps the whole text',
      slot: {
        placement: 'backTop',
        element: 'text',
        maxChars: null,
        fontKey: 'block',
        plotFoilId: 1,
        textHeightMm: 60,
      },
      typed: 'Hoffmann-Schulze',
      text: 'Hoffmann-Schulze',
    },
  ] as const)('$name', ({ slot, typed, text }) => {
    expect(slotTextOf(slot, typed)).toBe(text);
  });
});

describe('slotFillsOf', () => {
  const layer = (overrides: Partial<ClothingDesignLayer>): ClothingDesignLayer => ({
    kind: 'text',
    xMm: 0,
    yMm: 0,
    rotationDeg: 0,
    scale: 1,
    plotFoilId: null,
    text: null,
    fontKey: null,
    pathData: null,
    printLogoId: null,
    boxWidthMm: null,
    boxHeightMm: null,
    ...overrides,
  });
  const area = (printAreaId: number, placement: PrintPlacement): PrintArea => ({
    printAreaId,
    name: placement,
    side: 'back',
    placement,
    rectLeft: 0,
    rectTop: 0,
    rectWidth: 1,
    rectHeight: 1,
    maxWidthMm: 300,
    maxHeightMm: 100,
  });
  const areas = [area(4, 'backTop'), area(5, 'breastLeft')];
  const data: ClothingDesignData = {
    printTemplateId: 2,
    areas: [
      { printAreaId: 4, layers: [layer({ text: 'LENA', fontKey: 'block', plotFoilId: 3 })] },
      { printAreaId: 5, layers: [layer({ kind: 'logo', printLogoId: 8, plotFoilId: 6 })] },
    ],
  };

  it('fills each slot from the stored design while its foil and logo are usable', () => {
    expect(slotFillsOf(data, areas, { foilIds: new Set([3, 6]), logoIds: new Set([8]) })).toEqual({
      texts: { backTop: 'LENA' },
      logos: { breastLeft: 8 },
      foils: { backTop: 3, breastLeft: 6 },
    });
  });

  it('leaves a gone foil to the slot default and a gone logo to be picked again', () => {
    expect(slotFillsOf(data, areas, { foilIds: new Set([6]), logoIds: new Set() })).toEqual({
      texts: { backTop: 'LENA' },
      logos: {},
      foils: { breastLeft: 6 },
    });
  });

  it('skips an area the article no longer has', () => {
    expect(
      slotFillsOf(data, [area(5, 'breastLeft')], {
        foilIds: new Set([3, 6]),
        logoIds: new Set([8]),
      }),
    ).toEqual({ texts: {}, logos: { breastLeft: 8 }, foils: { breastLeft: 6 } });
  });
});
