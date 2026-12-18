import { describe, expect, it } from 'vitest';
import type { PartDraft } from './template-parts';
import { boxFromSheetOf, boxOnSheetOf, isPartComplete, newPartOf, slotsOf } from './template-parts';

const partWith = (overrides: Partial<PartDraft>): PartDraft => ({
  key: 1,
  kind: 'groupName',
  placement: 'backCenter',
  box: { left: 0, top: 0, width: 1, height: 0.2 },
  fixedText: '',
  fixedLogoId: null,
  maxChars: '',
  fontKey: 'block',
  plotFoilId: 3,
  ...overrides,
});

describe('isPartComplete', () => {
  it.each([
    { name: 'a fixed text without text', part: { kind: 'fixedText', fixedText: ' ' }, done: false },
    { name: 'a fixed text', part: { kind: 'fixedText', fixedText: 'FCC' }, done: true },
    { name: 'a fixed logo without logo', part: { kind: 'fixedLogo' }, done: false },
    { name: 'a fixed logo', part: { kind: 'fixedLogo', fixedLogoId: 4 }, done: true },
    { name: 'a name field', part: { kind: 'memberText', maxChars: '12' }, done: true },
    { name: 'a four digit number', part: { kind: 'memberNumber', maxChars: '4' }, done: false },
    { name: 'a group name', part: {}, done: true },
    { name: 'a part without foil', part: { plotFoilId: null }, done: false },
  ] as const)('$name', ({ part, done }) => {
    expect(isPartComplete(partWith(part))).toBe(done);
  });
});

describe('slotsOf', () => {
  it('orders the parts as they read on the print, area by area', () => {
    const parts = [
      partWith({
        kind: 'fixedText',
        fixedText: 'unten',
        box: { left: 0, top: 0.6, width: 1, height: 0.2 },
      }),
      partWith({
        kind: 'fixedText',
        fixedText: 'rechts',
        box: { left: 0.5, top: 0, width: 0.5, height: 0.2 },
      }),
      partWith({
        kind: 'fixedText',
        fixedText: 'links',
        box: { left: 0, top: 0, width: 0.5, height: 0.2 },
      }),
      partWith({ kind: 'fixedText', fixedText: 'brust', placement: 'breastLeft' }),
    ];

    expect(slotsOf(parts).map((slot) => slot.fixedText)).toEqual([
      'brust',
      'links',
      'rechts',
      'unten',
    ]);
  });

  it('sends only what its kind carries', () => {
    const [slot] = slotsOf([
      partWith({ kind: 'memberLogo', fixedText: 'alt', fixedLogoId: 4, maxChars: '12' }),
    ]);

    expect(slot).toMatchObject({
      element: 'logo',
      fill: 'member',
      fixedText: null,
      fixedLogoId: null,
      maxChars: null,
      fontKey: null,
    });
  });
});

describe('newPartOf', () => {
  it('takes font and foil of the part before it on the same area', () => {
    const held = [partWith({ fontKey: 'script', plotFoilId: 7 })];

    expect(newPartOf('memberText', 'backCenter', 2, held, 3)).toMatchObject({
      fontKey: 'script',
      plotFoilId: 7,
    });
    expect(newPartOf('memberText', 'breastLeft', 2, held, 3)).toMatchObject({
      fontKey: 'block',
      plotFoilId: 3,
    });
  });
});

describe('boxFromSheetOf', () => {
  const sheet = { left: 0.1, top: 0.2, width: 0.8, height: 0.5 };
  const held = { left: 0.2, top: 0.2, width: 0.4, height: 0.4 };
  const draggedBy = (dx: number, dy: number) => {
    const placed = boxOnSheetOf(held, sheet);

    return boxFromSheetOf({ ...placed, left: placed.left + dx, top: placed.top + dy }, sheet, held);
  };

  it('keeps the size and stops at the edge when a part is dragged out', () => {
    const box = draggedBy(1, -1);

    expect(box).toMatchObject({ width: 0.4, height: 0.4, top: 0 });
    expect(box.left).toBeCloseTo(0.6, 9);
  });

  it('cuts a part at the edge when it is made too big', () => {
    const placed = boxOnSheetOf(held, sheet);
    const box = boxFromSheetOf({ ...placed, width: 2, height: 2 }, sheet, held);

    expect(box.left + box.width).toBeCloseTo(1, 9);
    expect(box.top + box.height).toBeCloseTo(1, 9);
  });
});
