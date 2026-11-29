import { describe, expect, it } from 'vitest';
import type { StepTaps } from './line-steps';
import {
  closedTaps,
  endRangeOf,
  freeMusicAt,
  nudgedTaps,
  openStartOf,
  splitSecondsOf,
  startRangeOf,
  stepTapsAt,
  tappedAt,
  tappedSpansOf,
} from './line-steps';

const marks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((seconds, index) => ({
  seconds,
  count: (index % 8) + 1,
}));

const steps = [
  { stepId: 1, startSeconds: 0, endSeconds: 4 },
  { stepId: 2, startSeconds: 4, endSeconds: 6 },
  { stepId: 3, startSeconds: 9, endSeconds: 11 },
];

const taps = (patch: Partial<StepTaps>): StepTaps => ({
  start: 6,
  ends: [],
  limit: 9,
  closed: false,
  ...patch,
});

describe('freeMusicAt', () => {
  it.each([
    { name: 'finds the music between two steps', seconds: 7.2, free: { start: 6, end: 9 } },
    { name: 'starts free music on the end of a step', seconds: 6, free: { start: 6, end: 9 } },
    {
      name: 'runs free music to the end after the last step',
      seconds: 11.5,
      free: { start: 11, end: 12 },
    },
    { name: 'finds none inside a step', seconds: 5, free: null },
    { name: 'finds none at the very end of the music', seconds: 11.9, free: null },
  ])('$name', ({ seconds, free }) => {
    expect(freeMusicAt(steps, 12, seconds)).toEqual(free);
  });
});

describe('stepTapsAt', () => {
  it.each([
    { name: 'starts on the nearest count', seconds: 6.8, start: 7 },
    { name: 'never starts inside the step before', seconds: 6.1, start: 6 },
    { name: 'starts where it is without counts', seconds: 6.4, start: 6.4, counted: false },
  ])('$name', ({ seconds, start, counted = true }) => {
    expect(stepTapsAt(steps, counted ? marks : [], 12, seconds)?.start).toBe(start);
  });

  it('takes the next step as the limit', () => {
    expect(stepTapsAt(steps, marks, 12, 6.8)?.limit).toBe(9);
  });

  it('refuses a start inside a step', () => {
    expect(stepTapsAt(steps, marks, 12, 5)).toBeNull();
  });
});

describe('tappedAt', () => {
  it.each([
    { name: 'ends the open step on the nearest count', at: 7.3, ends: [7], closed: false },
    { name: 'stops at the next step', at: 9.6, ends: [9], closed: true },
  ])('$name', ({ at, ends, closed }) => {
    const tapped = tappedAt(taps({}), marks, at);

    expect([tapped?.ends, tapped?.closed]).toEqual([ends, closed]);
  });

  it.each([
    { name: 'refuses a tap right on the last border', state: taps({ ends: [7] }), at: 7.1 },
    { name: 'refuses taps once closed', state: taps({ closed: true }), at: 8 },
  ])('$name', ({ state, at }) => {
    expect(tappedAt(state, marks, at)).toBeNull();
  });
});

describe('tappedSpansOf', () => {
  it.each([
    {
      name: 'leaves the open step out',
      state: taps({ ends: [7, 8] }),
      spans: [
        [6, 7],
        [7, 8],
      ],
    },
    {
      name: 'closes the open step at the limit',
      state: closedTaps(taps({ ends: [7] })),
      spans: [
        [6, 7],
        [7, 9],
      ],
    },
    {
      name: 'adds nothing when the last tap reached the limit',
      state: taps({ ends: [7, 9], closed: true }),
      spans: [
        [6, 7],
        [7, 9],
      ],
    },
  ])('$name', ({ state, spans }) => {
    expect(tappedSpansOf(state).map((span) => [span.start, span.end])).toEqual(spans);
  });

  it.each([
    { state: taps({ ends: [7] }), open: 7 },
    { state: closedTaps(taps({ ends: [7] })), open: null },
  ])('opens the next step at $open', ({ state, open }) => {
    expect(openStartOf(state)).toBe(open);
  });
});

describe('nudgedTaps', () => {
  const halfCount = { seconds: 7.5, count: 0 };

  it.each([
    {
      name: 'moves the last border a count earlier',
      state: taps({ ends: [7, 8] }),
      counts: [...marks, halfCount],
      direction: -1 as const,
      ends: [7, 7.5],
    },
    {
      name: 'moves the last border a count later',
      state: taps({ ends: [7] }),
      counts: marks,
      direction: 1 as const,
      ends: [8],
    },
    {
      name: 'stays clear of the border before',
      state: taps({ ends: [7, 7.5] }),
      counts: marks,
      direction: -1 as const,
      ends: null,
    },
    {
      name: 'has nothing to move before a tap',
      state: taps({}),
      counts: marks,
      direction: 1 as const,
      ends: null,
    },
  ])('$name', ({ state, counts, direction, ends }) => {
    expect(nudgedTaps(state, counts, direction)?.ends ?? null).toEqual(ends);
  });
});

describe('splitSecondsOf', () => {
  const first = { stepId: 1, startSeconds: 0, endSeconds: 4 };

  it.each([
    { name: 'splits on the nearest count', step: first, seconds: 2.4, at: 2 },
    { name: 'never splits right at a border', step: first, seconds: 0.05, at: null },
    { name: 'splits close to a border on the count inside', step: first, seconds: 0.3, at: 1 },
    { name: 'splits nothing outside the step', step: first, seconds: 4.5, at: null },
    {
      name: 'cannot split a step too short to halve',
      step: { stepId: 9, startSeconds: 2, endSeconds: 2.4 },
      seconds: 2.2,
      at: null,
    },
  ])('$name', ({ step, seconds, at }) => {
    expect(splitSecondsOf(step, marks, seconds)).toBe(at);
  });
});

describe('border ranges', () => {
  it.each([
    {
      name: 'lets a touching end run into the next step',
      stepId: 1,
      range: { start: 0.25, end: 5.75 },
    },
    {
      name: 'lets an end run up to the next step after a gap',
      stepId: 2,
      range: { start: 4.25, end: 9 },
    },
    {
      name: 'lets the last end run to the end of the music',
      stepId: 3,
      range: { start: 9.25, end: 12 },
    },
  ])('$name', ({ stepId, range }) => {
    expect(endRangeOf(steps, stepId, 12)).toEqual(range);
  });

  it.each([
    {
      name: 'lets the first start run to the beginning',
      stepId: 1,
      range: { start: 0, end: 3.75 },
    },
    {
      name: 'lets a touching start run into the step before',
      stepId: 2,
      range: { start: 0.25, end: 5.75 },
    },
    {
      name: 'lets a start run back to the step before a gap',
      stepId: 3,
      range: { start: 6, end: 10.75 },
    },
  ])('$name', ({ stepId, range }) => {
    expect(startRangeOf(steps, stepId)).toEqual(range);
  });
});
