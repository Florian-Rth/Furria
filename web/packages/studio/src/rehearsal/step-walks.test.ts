import { describe, expect, it } from 'vitest';
import type { KeyframeEasing, SpotPath, TimedKeyframe } from '../models/choreography-motion';
import type { CountMark } from '../models/music-timeline';
import type { StepPicture } from './step-pictures';
import { pictureFormationOf, stepPicturesOf } from './step-pictures';
import {
  countsMovedOf,
  defaultWalkWindowOf,
  spotExitOf,
  stepWalksOf,
  walkInto,
  walkRemoved,
  walkWindowMoved,
  walkWindowOf,
} from './step-walks';

const key = (
  seconds: number,
  rightMetres: number,
  backMetres: number,
  easing: KeyframeEasing = 'linear',
): TimedKeyframe => ({
  seconds,
  position: { rightMetres, backMetres },
  bend: null,
  easing,
  facingDegrees: null,
});

const everySecond = (until: number): CountMark[] =>
  Array.from({ length: until + 1 }, (_, seconds) => ({ seconds, count: (seconds % 8) + 1 }));

const third: StepPicture = { stepId: 3, at: 8, walkRoom: { start: 4, end: 8 } };

const path = (spotId: number, keyframes: TimedKeyframe[]): SpotPath => ({ spotId, keyframes });

const timedOf = (keyframes: readonly TimedKeyframe[] | undefined): [number, number, string][] =>
  (keyframes ?? []).map((keyframe) => [
    keyframe.seconds,
    keyframe.position.rightMetres,
    keyframe.easing,
  ]);

describe('countsMovedOf', () => {
  const room = { start: 0, end: 12 };

  it.each([
    { case: 'one count on', seconds: 4, counts: 1, marks: everySecond(12), expected: 5 },
    { case: 'one count back', seconds: 4, counts: -1, marks: everySecond(12), expected: 3 },
    { case: 'eight counts back', seconds: 12, counts: -8, marks: everySecond(12), expected: 4 },
    { case: 'on to the next count', seconds: 4.3, counts: 1, marks: everySecond(12), expected: 5 },
    {
      case: 'back to the last count',
      seconds: 4.3,
      counts: -1,
      marks: everySecond(12),
      expected: 4,
    },
    {
      case: 'no further than the room',
      seconds: 11,
      counts: 3,
      marks: everySecond(12),
      expected: 12,
    },
    {
      case: 'no earlier than the room',
      seconds: 4,
      counts: -20,
      marks: everySecond(12),
      expected: 0,
    },
    { case: 'half seconds without a beat grid', seconds: 4, counts: 1, marks: [], expected: 4.5 },
    {
      case: 'half seconds back without a beat grid',
      seconds: 4,
      counts: -2,
      marks: [],
      expected: 3,
    },
  ])('moves $case', ({ seconds, counts, marks, expected }) => {
    expect(countsMovedOf(seconds, counts, marks, room)).toBe(expected);
  });
});

describe('defaultWalkWindowOf', () => {
  it.each([
    {
      case: 'the last eight counts before the step',
      picture: { stepId: 3, at: 12, walkRoom: { start: 2, end: 12 } },
      marks: everySecond(16),
      expected: { start: 4, end: 12 },
    },
    {
      case: 'the whole step before when it is shorter',
      picture: { stepId: 3, at: 12, walkRoom: { start: 9, end: 12 } },
      marks: everySecond(16),
      expected: { start: 9, end: 12 },
    },
    {
      case: 'eight half seconds without a beat grid',
      picture: { stepId: 3, at: 12, walkRoom: { start: 2, end: 12 } },
      marks: [],
      expected: { start: 8, end: 12 },
    },
    {
      case: 'nothing for the first step',
      picture: { stepId: 1, at: 0, walkRoom: null },
      marks: everySecond(16),
      expected: null,
    },
  ])('walks $case', ({ picture, marks, expected }) => {
    expect(defaultWalkWindowOf(picture, marks)).toEqual(expected);
  });
});

describe('walkWindowOf', () => {
  it('reaches from the earliest start to the latest arrival of the walking dancers', () => {
    const paths = [
      path(1, [key(4, 0, 0), key(5, 0, 0), key(7, 2, 0), key(8, 2, 0)]),
      path(2, [key(4, 1, 1), key(6, 1, 1), key(8, 3, 3)]),
      path(3, [key(4, 5, 5), key(8, 6, 6, 'jump')]),
    ];

    expect(walkWindowOf(paths, third)).toEqual({ start: 5, end: 8 });
  });

  it('has no window when everyone switches or stands', () => {
    const paths = [path(1, [key(4, 5, 5), key(8, 6, 6, 'jump')]), path(2, [key(0, 1, 1)])];

    expect(walkWindowOf(paths, third)).toBeNull();
  });

  it('reads a dance from before start pictures unchanged: its moves walk through the step before', () => {
    const paths = [path(1, [key(0, 0, 0), key(4, 2, 0, 'easeInOut'), key(8, 4, 0, 'easeInOut')])];
    const [, second, end] = stepPicturesOf([
      { stepId: 1, range: { start: 0, end: 4 } },
      { stepId: 2, range: { start: 4, end: 8 } },
    ]);

    expect(
      [second, end].map((picture) =>
        picture === undefined
          ? null
          : [walkWindowOf(paths, picture), pictureFormationOf(paths, picture).get(1)?.rightMetres],
      ),
    ).toEqual([
      [{ start: 0, end: 4 }, 2],
      [{ start: 4, end: 8 }, 4],
    ]);
  });
});

describe('stepWalksOf', () => {
  it('lists the window of every step walked into, the dance end as no step', () => {
    const steps = [
      { stepId: 1, range: { start: 0, end: 4 } },
      { stepId: 2, range: { start: 4, end: 8 } },
      { stepId: 3, range: { start: 8, end: 12 } },
    ];
    const paths = [
      path(1, [key(0, 0, 0), key(2, 0, 0), key(4, 2, 0), key(8, 4, 0, 'jump'), key(12, 5, 0)]),
    ];

    expect(stepWalksOf(paths, steps)).toEqual([
      { stepId: 2, window: { start: 2, end: 4 } },
      { stepId: null, window: { start: 8, end: 12 } },
    ]);
  });
});

describe('walkInto', () => {
  const paths = [
    path(1, [key(0, 0, 0), key(4, 0, 0), key(8, 2, 0, 'jump')]),
    path(2, [key(0, 1, 1), key(8, 1, 1, 'jump')]),
    path(3, [key(4, 3, 3), key(8, 4, 4, 'easeInOut')]),
  ];

  it.each([
    {
      case: 'arriving as the step starts',
      window: { start: 6, end: 8 },
      expected: [
        [0, 0, 'linear'],
        [4, 0, 'linear'],
        [6, 0, 'linear'],
        [8, 2, 'easeInOut'],
      ],
    },
    {
      case: 'arriving early and holding until the step starts',
      window: { start: 4, end: 7 },
      expected: [
        [0, 0, 'linear'],
        [4, 0, 'linear'],
        [7, 2, 'easeInOut'],
        [8, 2, 'linear'],
      ],
    },
  ])('lets only switching dancers walk straight into the step, $case', ({ window, expected }) => {
    const tracks = walkInto(paths, third, window);

    expect([[...tracks.keys()], timedOf(tracks.get(1))]).toEqual([[1], expected]);
  });

  it('walks nobody in a window outside the step before', () => {
    expect(walkInto(paths, third, { start: 2, end: 8 }).size).toBe(0);
  });

  it('walks into the end of the dance like into a step', () => {
    const end: StepPicture = { stepId: null, at: 12, walkRoom: { start: 8, end: 12 } };
    const tracks = walkInto([path(1, [key(0, 0, 0), key(12, 2, 0, 'jump')])], end, {
      start: 10,
      end: 12,
    });

    expect(timedOf(tracks.get(1))).toEqual([
      [0, 0, 'linear'],
      [10, 0, 'linear'],
      [12, 2, 'easeInOut'],
    ]);
  });
});

describe('walkWindowMoved', () => {
  const marks = everySecond(16);
  const straight = [path(1, [key(0, 0, 0), key(4, 0, 0), key(8, 2, 0, 'easeInOut')])];

  it.each([
    {
      case: 'a later start keeps the arrival',
      edge: 'start' as const,
      counts: 2,
      marks,
      expected: [
        [0, 0, 'linear'],
        [4, 0, 'linear'],
        [6, 0, 'linear'],
        [8, 2, 'easeInOut'],
      ],
    },
    {
      case: 'an earlier end holds until the step starts',
      edge: 'end' as const,
      counts: -1,
      marks,
      expected: [
        [0, 0, 'linear'],
        [4, 0, 'linear'],
        [7, 2, 'easeInOut'],
        [8, 2, 'linear'],
      ],
    },
    {
      case: 'without a beat grid in half seconds',
      edge: 'start' as const,
      counts: 2,
      marks: [],
      expected: [
        [0, 0, 'linear'],
        [4, 0, 'linear'],
        [5, 0, 'linear'],
        [8, 2, 'easeInOut'],
      ],
    },
  ])('retimes the walk: $case', ({ edge, counts, marks: grid, expected }) => {
    expect(timedOf(walkWindowMoved(straight, third, edge, counts, grid).get(1))).toEqual(expected);
  });

  it('stretches a drawn way with the window', () => {
    const drawn = [path(1, [key(4, 0, 0), key(6, 1, 0, 'easeIn'), key(8, 2, 0, 'easeOut')])];

    expect(timedOf(walkWindowMoved(drawn, third, 'start', 2, marks).get(1))).toEqual([
      [4, 0, 'linear'],
      [6, 0, 'linear'],
      [7, 1, 'easeIn'],
      [8, 2, 'easeOut'],
    ]);
  });

  it.each([
    { case: 'close the window', edge: 'start' as const, counts: 4 },
    { case: 'leave the step before', edge: 'end' as const, counts: 1 },
  ])('changes nothing when the edge would $case', ({ edge, counts }) => {
    expect(walkWindowMoved(straight, third, edge, counts, marks).size).toBe(0);
  });
});

describe('walkRemoved', () => {
  it('turns every walk into a switch where the step starts', () => {
    const paths = [
      path(1, [key(0, 0, 0), key(4, 0, 0), key(6, 0, 0), key(7, 2, 0), key(8, 2, 0)]),
      path(2, [key(0, 1, 1), key(8, 3, 3, 'jump')]),
    ];
    const tracks = walkRemoved(paths, third);

    expect([[...tracks.keys()], timedOf(tracks.get(1))]).toEqual([
      [1],
      [
        [0, 0, 'linear'],
        [4, 0, 'linear'],
        [8, 2, 'jump'],
      ],
    ]);
  });
});

describe('spotExitOf', () => {
  it.each([
    {
      case: 'a walk in the last counts before the next step',
      keyframes: [key(0, 0, 0), key(6, 0, 0), key(8, 2, 0, 'easeInOut')],
      expected: { kind: 'walks', window: { start: 6, end: 8 } },
    },
    {
      case: 'a walk that arrives before the next step and holds',
      keyframes: [key(0, 0, 0), key(5, 0, 0), key(7, 2, 0, 'easeInOut'), key(8, 2, 0)],
      expected: { kind: 'walks', window: { start: 5, end: 7 } },
    },
    {
      case: 'a walk over the whole step',
      keyframes: [key(4, 0, 0), key(8, 2, 0, 'easeInOut')],
      expected: { kind: 'walks', window: { start: 4, end: 8 } },
    },
    {
      case: 'a switch where the next step starts',
      keyframes: [key(0, 0, 0), key(8, 2, 0, 'jump')],
      expected: { kind: 'switches' },
    },
    {
      case: 'the same place in both steps',
      keyframes: [key(0, 1, 1), key(8, 1, 1, 'jump')],
      expected: { kind: 'stays' },
    },
    {
      case: 'a walk before the step that ends where the next step starts',
      keyframes: [key(0, 0, 0), key(4, 2, 0, 'easeInOut'), key(12, 2, 0)],
      expected: { kind: 'stays' },
    },
    { case: 'no place at all', keyframes: [], expected: { kind: 'stays' } },
  ])('reads $case', ({ keyframes, expected }) => {
    expect(spotExitOf(keyframes, third)).toEqual(expected);
  });
});
