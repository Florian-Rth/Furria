import { describe, expect, it } from 'vitest';
import type { ClothingDesignData, ClothingDesignLayer } from './design-schemas';
import type { PrintArea, PrintPlacement, PrintTemplateSlot } from './print-schemas';
import type { PlannedLayer, SlotPlan } from './template-design';
import {
  designDataOf,
  ownGroupNameOf,
  slotBoxOf,
  slotFillsOf,
  slotPlansOf,
  slotTextOf,
} from './template-design';

const slotWith = (overrides: Partial<PrintTemplateSlot>): PrintTemplateSlot => ({
  placement: 'backTop',
  element: 'text',
  fill: 'member',
  fixedText: null,
  fixedLogoId: null,
  maxChars: null,
  fontKey: 'block',
  boxLeft: 0,
  boxTop: 0,
  boxWidth: 1,
  boxHeight: 1,
  plotFoilId: 1,
  ...overrides,
});

const layerWith = (overrides: Partial<ClothingDesignLayer>): ClothingDesignLayer => ({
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

const areaAt = (printAreaId: number, placement: PrintPlacement): PrintArea => ({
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

const planOf = (key: number, area: PrintArea, slot: PrintTemplateSlot): SlotPlan => ({
  key,
  slot,
  area,
});

describe('slotTextOf', () => {
  it.each([
    {
      name: 'a number slot keeps digits only',
      slot: slotWith({ element: 'number' }),
      typed: 'Nr. 1a1',
      text: '11',
    },
    {
      name: 'a name slot is cut at its character limit',
      slot: slotWith({ maxChars: 4 }),
      typed: 'Hoffmann',
      text: 'Hoff',
    },
    {
      name: 'a number slot cuts after dropping the letters',
      slot: slotWith({ element: 'number', maxChars: 2 }),
      typed: 'a1b2c3',
      text: '12',
    },
    {
      name: 'a name slot without a limit keeps the whole text',
      slot: slotWith({}),
      typed: 'Hoffmann-Schulze',
      text: 'Hoffmann-Schulze',
    },
  ])('$name', ({ slot, typed, text }) => {
    expect(slotTextOf(slot, typed)).toBe(text);
  });
});

describe('slotFillsOf', () => {
  const back = areaAt(4, 'backTop');
  const breast = areaAt(5, 'breastLeft');
  const plans = [
    planOf(0, back, slotWith({ fill: 'fixed', fixedText: 'FCC', maxChars: null })),
    planOf(1, breast, slotWith({ element: 'logo', fontKey: null })),
    planOf(2, back, slotWith({ fill: 'groupName' })),
    planOf(3, back, slotWith({})),
  ];
  const data: ClothingDesignData = {
    printTemplateId: 2,
    areas: [
      {
        printAreaId: 4,
        layers: [
          layerWith({ text: 'FCC', plotFoilId: 9 }),
          layerWith({ text: 'Blaue Garde', plotFoilId: 3 }),
          layerWith({ text: 'LENA', plotFoilId: 3 }),
        ],
      },
      { printAreaId: 5, layers: [layerWith({ kind: 'logo', printLogoId: 8, plotFoilId: 6 })] },
    ],
  };

  it('gives each part its own layer back and leaves fixed parts alone', () => {
    expect(
      slotFillsOf(data, plans, { foilIds: new Set([3, 6, 9]), logoIds: new Set([8]) }),
    ).toEqual({
      texts: { 3: 'LENA' },
      logos: { 1: 8 },
      foils: { 1: 6, 2: 3, 3: 3 },
      groupName: 'Blaue Garde',
    });
  });

  it('leaves a gone foil to the part default and a gone logo to be picked again', () => {
    expect(slotFillsOf(data, plans, { foilIds: new Set([6]), logoIds: new Set() })).toEqual({
      texts: { 3: 'LENA' },
      logos: {},
      foils: { 1: 6 },
      groupName: 'Blaue Garde',
    });
  });

  it('skips a layer whose part now holds something else', () => {
    const changed = [planOf(0, breast, slotWith({}))];

    expect(slotFillsOf(data, changed, { foilIds: new Set([6]), logoIds: new Set([8]) })).toEqual({
      texts: {},
      logos: {},
      foils: {},
      groupName: null,
    });
  });
});

describe('ownGroupNameOf', () => {
  it.each([
    { name: 'takes the only group', chosen: null, own: ['Garde'], result: 'Garde' },
    { name: 'asks among several groups', chosen: null, own: ['Garde', 'Rat'], result: null },
    { name: 'keeps the chosen group', chosen: 'Rat', own: ['Garde', 'Rat'], result: 'Rat' },
    { name: 'drops a group left since', chosen: 'Alt', own: ['Garde', 'Rat'], result: null },
    { name: 'has nothing without a group', chosen: null, own: [], result: null },
  ])('$name', ({ chosen, own, result }) => {
    expect(ownGroupNameOf(chosen, own)).toBe(result);
  });
});

describe('slotBoxOf', () => {
  it('scales the part to the millimetres of the print area', () => {
    const slot = slotWith({ boxLeft: 0.5, boxTop: 0.25, boxWidth: 0.5, boxHeight: 0.75 });

    expect(slotBoxOf(planOf(0, areaAt(4, 'backTop'), slot))).toEqual({
      xMm: 150,
      yMm: 25,
      widthMm: 150,
      heightMm: 75,
    });
  });
});

describe('designDataOf', () => {
  const template = {
    printTemplateId: 2,
    name: 'Rücken',
    slots: [
      slotWith({ fixedText: 'FCC', fill: 'fixed' }),
      slotWith({ placement: 'breastLeft' }),
      slotWith({}),
    ],
  };
  const plans = slotPlansOf(template, [areaAt(5, 'breastLeft'), areaAt(4, 'backTop')]);
  const plannedWith = (texts: readonly (string | null)[]): PlannedLayer[] =>
    plans.map((plan, index) => {
      const text = texts[index] ?? null;

      return { plan, layer: text === null ? null : layerWith({ text }) };
    });

  it('gathers the parts of one area in template order', () => {
    const data = designDataOf(template, plannedWith(['FCC', 'M', 'LENA']));

    expect(
      data?.areas.map((area) => [area.printAreaId, area.layers.map((layer) => layer.text)]),
    ).toEqual([
      [4, ['FCC', 'LENA']],
      [5, ['M']],
    ]);
  });

  it('is no design while a part is empty', () => {
    expect(designDataOf(template, plannedWith(['FCC', null, 'LENA']))).toBeNull();
  });
});
