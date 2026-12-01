import { describe, expect, it } from 'vitest';
import type { SpotPath, TimedKeyframe } from './choreography-motion';
import {
  easedProgress,
  facingOnMove,
  pointOnMove,
  poseAt,
  spotPathsOf,
} from './choreography-motion';
import type { MusicSegment } from './music-timeline';
import type { Choreography } from './studio-schemas';

const segment: MusicSegment = {
  songId: 1,
  mediaItemId: 1,
  audioUrl: '/a',
  peaksUrl: '/k',
  audible: true,
  sourceStart: 10,
  sourceEnd: 30,
  timelineStart: 0,
  timelineEnd: 20,
  beats: [],
};

const at = (rightMetres: number, backMetres: number) => ({ rightMetres, backMetres });

const keyframe = (seconds: number, patch: Partial<TimedKeyframe> = {}): TimedKeyframe => ({
  seconds,
  position: at(0, 0),
  bend: null,
  easing: 'linear',
  facingDegrees: null,
  ...patch,
});

describe('spotPathsOf', () => {
  it('places the keyframes on the music in time order and leaves out what was cut away', () => {
    const choreography: Choreography = {
      version: 1,
      tracks: [
        {
          spotId: 4,
          keyframes: [16, 12, 40].map((seconds) => ({
            sourceMediaItemId: 1,
            seconds,
            position: at(0, 1),
            bend: null,
            easing: 'linear' as const,
            facingDegrees: null,
          })),
        },
      ],
    };

    const [path] = spotPathsOf(choreography, [segment]);

    expect(path?.keyframes.map((placed) => placed.seconds)).toEqual([2, 6]);
  });
});

describe('easedProgress', () => {
  it.each([
    ['easeIn', 0.5, 0.25],
    ['easeOut', 0.5, 0.75],
    ['easeInOut', 0.75, 0.875],
    ['jump', 0.99, 0],
    ['jump', 1, 1],
  ] as const)('eases %s at %s to %s', (easing, progress, expected) => {
    expect(easedProgress(easing, progress)).toBeCloseTo(expected);
  });
});

describe('pointOnMove', () => {
  it('passes through the bend half way', () => {
    const middle = pointOnMove(at(0, 0), at(4, 0), at(2, 3), 0.5);

    expect([middle.rightMetres, middle.backMetres]).toEqual([2, 3]);
  });
});

describe('facingOnMove', () => {
  it.each([
    [10, 350, 0.25, 5],
    [90, 270, 0.5, 0],
    [null, 90, 1, 90],
  ])('turns from %s to %s at %s by the short way to %s', (from, to, progress, expected) => {
    expect(facingOnMove(from, to, progress)).toBe(expected);
  });
});

describe('poseAt', () => {
  const path: SpotPath = {
    spotId: 3,
    keyframes: [
      keyframe(2, { position: at(-2, 1) }),
      keyframe(4, { position: at(-2, 1) }),
      keyframe(8, { position: at(2, 3) }),
    ],
  };

  it.each([
    [3, at(-2, 1), false],
    [6, at(0, 2), true],
  ])('stands at %s seconds on %o, moving %s', (seconds, position, moving) => {
    const pose = poseAt(path, seconds);

    expect([pose?.position, pose?.moving]).toEqual([position, moving]);
  });

  it.each([
    [7.9, at(-2, 1), 0],
    [8, at(2, 3), 90],
  ])(
    'holds the place before a switch and is there at once at %s seconds',
    (seconds, position, facing) => {
      const switching: SpotPath = {
        spotId: 3,
        keyframes: [
          keyframe(4, { position: at(-2, 1), facingDegrees: 0 }),
          keyframe(8, { position: at(2, 3), easing: 'jump', facingDegrees: 90 }),
          keyframe(12, { position: at(2, 3), facingDegrees: 90 }),
        ],
      };
      const pose = poseAt(switching, seconds);

      expect([pose?.position, pose?.facingDegrees, pose?.moving]).toEqual([
        position,
        facing,
        false,
      ]);
    },
  );

  it('is already there when a switch lies a rounding error after the moment', () => {
    const switching: SpotPath = {
      spotId: 3,
      keyframes: [
        keyframe(4, { position: at(-2, 1) }),
        keyframe(8 + 1e-9, { position: at(2, 3), easing: 'jump' }),
      ],
    };

    expect(poseAt(switching, 8)?.position).toEqual(at(2, 3));
  });
});
