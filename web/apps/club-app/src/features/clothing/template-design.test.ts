import { describe, expect, it } from 'vitest';
import { slotTextOf } from './template-design';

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
