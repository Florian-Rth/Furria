import { describe, expect, it } from 'vitest';
import { danceGapsOf, stepEightsOf } from './rehearsal-model';

const marksEvery = (seconds: number, count: number): { seconds: number; count: number }[] =>
  Array.from({ length: count }, (_, index) => ({
    seconds: index * seconds,
    count: (index % 8) + 1,
  }));

describe('stepEightsOf', () => {
  it.each([
    { start: 0, end: 8, expected: { eights: 2, rest: 0 } },
    { start: 0, end: 5, expected: { eights: 1, rest: 2 } },
    { start: 2, end: 4, expected: { eights: 0, rest: 4 } },
    { start: 0, end: 0.4, expected: { eights: 0, rest: 1 } },
    { start: 0, end: 4 + 1e-9, expected: { eights: 1, rest: 0 } },
    { start: 1 - 1e-9, end: 5, expected: { eights: 1, rest: 0 } },
    { start: 30, end: 32, expected: null },
  ])('counts the beats from $start to $end', ({ start, end, expected }) => {
    expect(stepEightsOf(marksEvery(0.5, 40), { start, end })).toEqual(expected);
  });
});

describe('danceGapsOf', () => {
  it.each([
    {
      name: 'music before the first step',
      ranges: [{ start: 12, end: 20 }],
      expected: [{ start: 0, end: 12 }],
    },
    {
      name: 'music between two steps',
      ranges: [
        { start: 0, end: 10 },
        { start: 15, end: 20 },
      ],
      expected: [{ start: 10, end: 15 }],
    },
    {
      name: 'steps back to back',
      ranges: [
        { start: 0, end: 10 },
        { start: 10, end: 20 },
      ],
      expected: [],
    },
    {
      name: 'a pause shorter than half a second',
      ranges: [
        { start: 0.3, end: 10 },
        { start: 10.4, end: 20 },
      ],
      expected: [],
    },
  ])('finds $name', ({ ranges, expected }) => {
    expect(danceGapsOf(ranges)).toEqual(expected);
  });
});
