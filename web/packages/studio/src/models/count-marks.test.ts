import { countEightsOf } from '@furria/studio/count-marks';
import { describe, expect, it } from 'vitest';

const marks = [
  { seconds: 1, count: 7 },
  { seconds: 1.5, count: 8 },
  { seconds: 2, count: 1 },
  { seconds: 2.5, count: 2 },
  { seconds: 3, count: 3 },
  { seconds: 3.5, count: 1 },
];

describe('countEightsOf', () => {
  it('starts a new eight on every count that does not climb', () => {
    expect(countEightsOf(marks)).toEqual([1, 1, 2, 2, 2, 3]);
  });
});
