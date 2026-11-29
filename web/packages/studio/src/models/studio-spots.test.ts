import { describe, expect, it } from 'vitest';
import type { HolderSeat, SpotHolders } from './studio-spots';
import { swappedHoldersOf } from './studio-spots';

describe('swappedHoldersOf', () => {
  it.each<[string, SpotHolders, HolderSeat, HolderSeat, (number | null)[] | null]>([
    [
      'two holders trade their spots',
      [11, 12, 13],
      { kind: 'spot', index: 0 },
      { kind: 'spot', index: 2 },
      [13, 12, 11],
    ],
    [
      'a holder moves to a free spot and frees the old one',
      [11, null, 13],
      { kind: 'spot', index: 2 },
      { kind: 'spot', index: 1 },
      [11, 13, null],
    ],
    [
      'a member without a spot takes over a held one',
      [11, 12],
      { kind: 'none', personId: 20 },
      { kind: 'spot', index: 1 },
      [11, 20],
    ],
    [
      'a member without a spot takes a free one',
      [11, null],
      { kind: 'spot', index: 1 },
      { kind: 'none', personId: 20 },
      [11, 20],
    ],
    [
      'two members without a spot have nothing to trade',
      [11],
      { kind: 'none', personId: 20 },
      { kind: 'none', personId: 21 },
      null,
    ],
    [
      'two free spots have nothing to trade',
      [null, 12, null],
      { kind: 'spot', index: 0 },
      { kind: 'spot', index: 2 },
      null,
    ],
    [
      'a spot traded with itself changes nothing',
      [11, 12],
      { kind: 'spot', index: 1 },
      { kind: 'spot', index: 1 },
      null,
    ],
  ])('%s', (_case, holders, first, second, expected) => {
    expect(swappedHoldersOf(holders, first, second)).toEqual(expected);
  });
});
