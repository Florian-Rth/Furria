import { describe, expect, it } from 'vitest';
import type { KeyframeEasing, SpotPath, TimedKeyframe } from '../models/choreography-motion';
import type { CountMark } from '../models/music-timeline';
import { tracksFollowingBordersOf } from './border-tracks';
import type { PictureStep } from './step-pictures';

const key = (
  seconds: number,
  rightMetres: number,
  easing: KeyframeEasing = 'linear',
): TimedKeyframe => ({
  seconds,
  position: { rightMetres, backMetres: 2 },
  bend: null,
  easing,
  facingDegrees: null,
});

const steps = (...spans: [number, number, number][]): PictureStep[] =>
  spans.map(([stepId, start, end]) => ({ stepId, range: { start, end } }));

const everySecond = (until: number): CountMark[] =>
  Array.from({ length: until + 1 }, (_, seconds) => ({ seconds, count: (seconds % 8) + 1 }));

const dancer = (keyframes: TimedKeyframe[]): SpotPath[] => [{ spotId: 5, keyframes }];

type Keys = [number, number, string][];

const keysOf = (track: readonly TimedKeyframe[] | undefined): Keys | null =>
  track === undefined
    ? null
    : track.map((keyframe) => [keyframe.seconds, keyframe.position.rightMetres, keyframe.easing]);

const followedOf = (
  keyframes: TimedKeyframe[],
  before: PictureStep[],
  after: PictureStep[],
  marks: CountMark[] = everySecond(40),
): Keys | null => keysOf(tracksFollowingBordersOf(dancer(keyframes), before, after, marks).get(5));

const threeSteps = steps([1, 0, 8], [2, 8, 24], [3, 24, 32]);
const walkIntoThird = [key(0, 0), key(16, 0), key(24, 4, 'easeInOut')];

describe('a moved step start', () => {
  it.each<{ name: string; keyframes: TimedKeyframe[]; at: number; expected: Keys }>([
    {
      name: 'carries the walk into it, still eight counts long',
      keyframes: walkIntoThird,
      at: 20,
      expected: [
        [0, 0, 'linear'],
        [12, 0, 'linear'],
        [20, 4, 'easeInOut'],
      ],
    },
    {
      name: 'squeezes the walk when the step before gets too short for it',
      keyframes: walkIntoThird,
      at: 14,
      expected: [
        [0, 0, 'linear'],
        [8, 0, 'linear'],
        [14, 4, 'easeInOut'],
      ],
    },
    {
      name: 'carries a switch',
      keyframes: [key(0, 1), key(24, 5, 'jump')],
      at: 28,
      expected: [
        [0, 1, 'linear'],
        [28, 5, 'jump'],
      ],
    },
  ])('$name', ({ keyframes, at, expected }) => {
    expect(followedOf(keyframes, threeSteps, steps([1, 0, 8], [2, 8, at], [3, at, 32]))).toEqual(
      expected,
    );
  });

  it.each<{ name: string; at: number; expected: Keys | null }>([
    { name: 'leaves the walk out of it alone while it fits', at: 12, expected: null },
    {
      name: 'starts the walk out of it no earlier than the step',
      at: 18,
      expected: [
        [0, 0, 'linear'],
        [18, 0, 'linear'],
        [24, 4, 'easeInOut'],
      ],
    },
  ])('$name', ({ at, expected }) => {
    expect(
      followedOf(walkIntoThird, threeSteps, steps([1, 0, at], [2, at, 24], [3, 24, 32])),
    ).toEqual(expected);
  });

  it('starts a walk that began at the old start where it began', () => {
    expect(
      followedOf(
        [key(0, 0), key(8, 2, 'jump'), key(24, 6, 'easeInOut')],
        threeSteps,
        steps([1, 0, 6], [2, 6, 24], [3, 24, 32]),
      ),
    ).toEqual([
      [0, 0, 'linear'],
      [6, 2, 'jump'],
      [8, 2, 'linear'],
      [24, 6, 'easeInOut'],
    ]);
  });
  it('squeezes every dancer of a walk together', () => {
    const tracks = tracksFollowingBordersOf(
      [
        { spotId: 5, keyframes: walkIntoThird },
        { spotId: 6, keyframes: [key(0, 1), key(20, 1), key(24, 6, 'easeInOut')] },
      ],
      threeSteps,
      steps([1, 0, 8], [2, 8, 14], [3, 14, 32]),
      everySecond(40),
    );

    expect([keysOf(tracks.get(5)), keysOf(tracks.get(6))]).toEqual([
      [
        [0, 0, 'linear'],
        [8, 0, 'linear'],
        [14, 4, 'easeInOut'],
      ],
      [
        [0, 1, 'linear'],
        [11, 1, 'linear'],
        [14, 6, 'easeInOut'],
      ],
    ]);
  });

  it('moves the first step start with its place', () => {
    expect(
      followedOf(
        [key(0, 1), key(8, 3, 'jump')],
        threeSteps,
        steps([1, 2, 8], [2, 8, 24], [3, 24, 32]),
      ),
    ).toEqual([
      [2, 1, 'linear'],
      [8, 3, 'jump'],
    ]);
  });
});

describe('a moved dance end', () => {
  const twoSteps = steps([1, 0, 8], [2, 8, 16]);
  const walkIntoEnd = [key(0, 0), key(12, 0), key(16, 4, 'easeInOut')];

  it('carries the walk into the end', () => {
    expect(followedOf(walkIntoEnd, twoSteps, steps([1, 0, 8], [2, 8, 20]))).toEqual([
      [0, 0, 'linear'],
      [16, 0, 'linear'],
      [20, 4, 'easeInOut'],
    ]);
  });

  it('keeps the walk four counts long where the music gets faster', () => {
    const faster: CountMark[] = [
      ...everySecond(19),
      ...Array.from({ length: 20 }, (_, index) => ({ seconds: 20 + index * 0.5, count: 1 })),
    ];

    expect(followedOf(walkIntoEnd, twoSteps, steps([1, 0, 8], [2, 8, 26]), faster)).toEqual([
      [0, 0, 'linear'],
      [24, 0, 'linear'],
      [26, 4, 'easeInOut'],
    ]);
  });

  it('carries the walk into an earlier end', () => {
    expect(followedOf(walkIntoEnd, twoSteps, steps([1, 0, 8], [2, 8, 14]))).toEqual([
      [0, 0, 'linear'],
      [10, 0, 'linear'],
      [14, 4, 'easeInOut'],
    ]);
  });

  it('counts half seconds without a beat grid', () => {
    expect(followedOf(walkIntoEnd, twoSteps, steps([1, 0, 8], [2, 8, 10]), [])).toEqual([
      [0, 0, 'linear'],
      [8, 0, 'linear'],
      [10, 4, 'easeInOut'],
    ]);
  });
});

describe('a split step', () => {
  const split = steps([1, 0, 8], [2, 8, 16], [9, 16, 24], [3, 24, 32]);

  it('keeps a walk that ends before the split as the walk into the new step', () => {
    expect(
      followedOf([key(0, 0), key(10, 0), key(14, 4, 'easeInOut'), key(24, 4)], threeSteps, split),
    ).toBeNull();
  });

  it('squeezes a walk across the split into the new step', () => {
    expect(followedOf(walkIntoThird.with(1, key(12, 0)), threeSteps, split)).toEqual([
      [0, 0, 'linear'],
      [12, 0, 'linear'],
      [16, 0, 'linear'],
      [24, 4, 'easeInOut'],
    ]);
  });
});

describe('a removed step start', () => {
  const merged = steps([1, 0, 8], [2, 8, 24]);
  const separate = steps([1, 0, 8], [2, 8, 16], [3, 16, 24]);

  it.each<{ name: string; keyframes: TimedKeyframe[]; expected: Keys }>([
    {
      name: 'moves its switch to the next start when nobody changes there',
      keyframes: [key(0, 0), key(16, 4, 'jump')],
      expected: [
        [0, 0, 'linear'],
        [24, 4, 'jump'],
      ],
    },
    {
      name: 'drops its switch before a walk into the next start',
      keyframes: [key(0, 0), key(16, 4, 'jump'), key(20, 4), key(24, 8, 'easeInOut')],
      expected: [
        [0, 0, 'linear'],
        [20, 0, 'linear'],
        [24, 8, 'easeInOut'],
      ],
    },
    {
      name: 'lets the walk into it lead into a switch at the next start',
      keyframes: [key(0, 0), key(12, 0), key(16, 4, 'easeInOut'), key(24, 8, 'jump')],
      expected: [
        [0, 0, 'linear'],
        [12, 0, 'linear'],
        [16, 8, 'easeInOut'],
        [24, 8, 'linear'],
      ],
    },
  ])('$name', ({ keyframes, expected }) => {
    expect(followedOf(keyframes, separate, merged)).toEqual(expected);
  });

  it('leaves the dance alone when the first step goes', () => {
    expect(
      followedOf([key(0, 0), key(8, 4, 'jump')], separate, steps([2, 8, 16], [3, 16, 24])),
    ).toBeNull();
  });

  it('folds into the next start across a gap', () => {
    expect(
      followedOf([key(0, 0), key(8, 4, 'jump')], separate, steps([1, 0, 8], [3, 16, 24])),
    ).toEqual([
      [0, 0, 'linear'],
      [16, 4, 'jump'],
    ]);
  });
});

describe('steps added into a gap', () => {
  it('squeezes a walk across them into the last one', () => {
    expect(
      followedOf(
        [key(0, 0), key(6, 0), key(16, 4, 'easeInOut')],
        steps([1, 0, 8], [3, 16, 24]),
        steps([1, 0, 8], [6, 8, 12], [7, 12, 16], [3, 16, 24]),
      ),
    ).toEqual([
      [0, 0, 'linear'],
      [6, 0, 'linear'],
      [12, 0, 'linear'],
      [16, 4, 'easeInOut'],
    ]);
  });
});
