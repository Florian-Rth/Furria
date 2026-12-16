import { describe, expect, it } from 'vitest';
import { restoreLossesOf } from './design-restore';

const basis = {
  areaIds: new Set([1]),
  foilIds: new Set([7]),
  logoIds: new Set([3]),
  logosFailed: false,
};

const layer = {
  xMm: 0,
  yMm: 0,
  rotationDeg: 0,
  scale: 1,
  fontKey: null,
  pathData: null,
  boxWidthMm: null,
  boxHeightMm: null,
};

describe('restoreLossesOf', () => {
  it.each([
    {
      name: 'a text whose foil is still in stock',
      printAreaId: 1,
      wire: { ...layer, kind: 'text' as const, text: 'Anna', plotFoilId: 7, printLogoId: null },
      expected: [],
    },
    {
      name: 'a text whose foil was retired',
      printAreaId: 1,
      wire: { ...layer, kind: 'text' as const, text: 'Anna', plotFoilId: 8, printLogoId: null },
      expected: [{ kind: 'text', text: 'Anna', reason: 'foil' }],
    },
    {
      name: 'a logo that is gone',
      printAreaId: 1,
      wire: { ...layer, kind: 'logo' as const, text: null, plotFoilId: 7, printLogoId: 4 },
      expected: [{ kind: 'logo', text: null, reason: 'logo' }],
    },
    {
      name: 'a raster logo that is still usable',
      printAreaId: 1,
      wire: { ...layer, kind: 'logo' as const, text: null, plotFoilId: null, printLogoId: 3 },
      expected: [],
    },
    {
      name: 'a gone logo in a retired foil',
      printAreaId: 1,
      wire: { ...layer, kind: 'logo' as const, text: null, plotFoilId: 8, printLogoId: 4 },
      expected: [{ kind: 'logo', text: null, reason: 'logo' }],
    },
    {
      name: 'a shape on a print area the article lost',
      printAreaId: 2,
      wire: { ...layer, kind: 'shape' as const, text: null, plotFoilId: 7, printLogoId: null },
      expected: [{ kind: 'shape', text: null, reason: 'area' }],
    },
  ])('$name', ({ printAreaId, wire, expected }) => {
    const data = { printTemplateId: null, areas: [{ printAreaId, layers: [wire] }] };

    expect(restoreLossesOf(data, basis)).toEqual(expected);
  });

  it('names a logo as unloaded when the logo list failed to load', () => {
    const wire = { ...layer, kind: 'logo' as const, text: null, plotFoilId: null, printLogoId: 3 };
    const data = { printTemplateId: null, areas: [{ printAreaId: 1, layers: [wire] }] };
    const failed = { ...basis, logoIds: new Set<number>(), logosFailed: true };

    expect(restoreLossesOf(data, failed)).toEqual([
      { kind: 'logo', text: null, reason: 'logoUnloaded' },
    ]);
  });
});
