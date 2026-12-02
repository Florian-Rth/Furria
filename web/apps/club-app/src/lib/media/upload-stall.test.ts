import { describe, expect, it } from 'vitest';
import { uploadFlowOf } from './upload-stall';

describe('uploadFlowOf', () => {
  it.each([
    { lastProgressAt: 0, resumedAt: 0, shownAt: 0, allSent: false, now: 14_999, flow: 'flowing' },
    { lastProgressAt: 0, resumedAt: 0, shownAt: 0, allSent: false, now: 15_000, flow: 'waiting' },
    { lastProgressAt: 0, resumedAt: 0, shownAt: 0, allSent: false, now: 60_000, flow: 'stalled' },
    { lastProgressAt: 0, resumedAt: 0, shownAt: 0, allSent: true, now: 119_999, flow: 'flowing' },
    { lastProgressAt: 0, resumedAt: 0, shownAt: 0, allSent: true, now: 120_000, flow: 'stalled' },
    {
      lastProgressAt: 0,
      resumedAt: 100_000,
      shownAt: 0,
      allSent: true,
      now: 200_000,
      flow: 'flowing',
    },
    {
      lastProgressAt: 0,
      resumedAt: 60_000,
      shownAt: 0,
      allSent: false,
      now: 65_000,
      flow: 'waiting',
    },
    {
      lastProgressAt: 0,
      resumedAt: 60_000,
      shownAt: 0,
      allSent: false,
      now: 120_000,
      flow: 'stalled',
    },
    {
      lastProgressAt: 1_000,
      resumedAt: 0,
      shownAt: 50_000,
      allSent: false,
      now: 59_999,
      flow: 'waiting',
    },
    {
      lastProgressAt: 1_000,
      resumedAt: 0,
      shownAt: 50_000,
      allSent: false,
      now: 60_000,
      flow: 'stalled',
    },
    {
      lastProgressAt: 50_000,
      resumedAt: 0,
      shownAt: 1_000,
      allSent: false,
      now: 100_000,
      flow: 'waiting',
    },
    {
      lastProgressAt: 50_000,
      resumedAt: 0,
      shownAt: 1_000,
      allSent: false,
      now: 110_000,
      flow: 'stalled',
    },
  ] as const)('is $flow at $now', ({ lastProgressAt, resumedAt, shownAt, allSent, now, flow }) => {
    expect(uploadFlowOf({ lastProgressAt, resumedAt, shownAt, allSent }, now)).toBe(flow);
  });
});
