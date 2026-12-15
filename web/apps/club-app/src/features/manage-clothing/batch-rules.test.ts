import { describe, expect, it } from 'vitest';
import { deadlineFieldsOf, deadlineInstantOf, stockQuantitiesOf } from './batch-rules';

describe('deadlineInstantOf', () => {
  it('keeps the held instant while day and time are unchanged', () => {
    const held = '2027-01-12T17:00:00.123+00:00';

    expect(deadlineInstantOf(deadlineFieldsOf(held))).toBe(held);
  });

  it('builds a new instant once the time changes', () => {
    const fields = { day: '2027-01-12', time: '20:30', held: '2027-01-12T17:00:00.123+00:00' };

    expect(deadlineInstantOf(fields)).toBe(new Date(2027, 0, 12, 20, 30).toISOString());
  });

  it.each([
    ['', '18:00'],
    ['2027-01-12', ''],
  ])('is missing without day %j or time %j', (day, time) => {
    expect(deadlineInstantOf({ day, time, held: null })).toBeNull();
  });
});

describe('stockQuantitiesOf', () => {
  it('keeps positive quantities of chosen articles, ordered by variant', () => {
    const quantities = new Map([
      [12, 3],
      [11, 2],
      [13, 0],
      [21, 5],
    ]);
    const articleOfVariant = new Map([
      [11, 1],
      [12, 1],
      [13, 1],
      [21, 2],
    ]);

    expect(stockQuantitiesOf(quantities, articleOfVariant, [1])).toEqual([
      { clothingVariantId: 11, quantity: 2 },
      { clothingVariantId: 12, quantity: 3 },
    ]);
  });

  it('drops quantities of variants it cannot place', () => {
    expect(stockQuantitiesOf(new Map([[99, 4]]), new Map(), [1])).toEqual([]);
  });
});
