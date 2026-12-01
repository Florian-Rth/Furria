import { describe, expect, it } from 'vitest';
import type { KeyframeEasing, TimedKeyframe } from '../models/choreography-motion';
import type { CountMark } from '../models/music-timeline';
import { picturesSwappedOf } from './picture-swap';
import type { PictureStep } from './step-pictures';

const key = (
  seconds: number,
  rightMetres: number,
  easing: KeyframeEasing = 'linear',
  facingDegrees: number | null = null,
): TimedKeyframe => ({
  seconds,
  position: { rightMetres, backMetres: 2 },
  bend: null,
  easing,
  facingDegrees,
});

const fourSteps: PictureStep[] = [
  { stepId: 1, range: { start: 0, end: 8 } },
  { stepId: 2, range: { start: 8, end: 16 } },
  { stepId: 3, range: { start: 16, end: 24 } },
  { stepId: 4, range: { start: 24, end: 32 } },
];

const everySecond: CountMark[] = Array.from({ length: 33 }, (_, seconds) => ({
  seconds,
  count: (seconds % 8) + 1,
}));

const swappedTrackOf = (
  keyframes: TimedKeyframe[],
  stepId: number,
  otherStepId: number,
): readonly TimedKeyframe[] | undefined =>
  picturesSwappedOf([{ spotId: 5, keyframes }], fourSteps, stepId, otherStepId, everySecond).get(5);

const swappedOf = (
  keyframes: TimedKeyframe[],
  stepId: number,
  otherStepId: number,
): [number, number, string][] | null => {
  const track = swappedTrackOf(keyframes, stepId, otherStepId);

  return track === undefined
    ? null
    : track.map((keyframe) => [keyframe.seconds, keyframe.position.rightMetres, keyframe.easing]);
};

describe('picturesSwappedOf', () => {
  it('swaps where each step starts and the walk into it, the steps between follow', () => {
    expect(
      swappedOf([key(0, 0), key(4, 0), key(8, 2, 'easeInOut'), key(24, 6, 'jump')], 4, 2),
    ).toEqual([
      [0, 0, 'linear'],
      [8, 6, 'jump'],
      [20, 6, 'linear'],
      [24, 2, 'easeInOut'],
    ]);
  });

  it('swaps where each dancer looks', () => {
    const track = swappedTrackOf(
      [key(0, 0, 'linear', 0), key(8, 2, 'jump', 90), key(24, 6, 'jump', 180)],
      2,
      4,
    );

    expect(
      track?.map((keyframe) => [
        keyframe.seconds,
        keyframe.position.rightMetres,
        keyframe.facingDegrees,
      ]),
    ).toEqual([
      [0, 0, 0],
      [8, 6, 180],
      [24, 2, 90],
    ]);
  });

  it('gives the first step only the place, never a walk', () => {
    expect(swappedOf([key(0, 0), key(12, 0), key(16, 4, 'easeInOut')], 1, 3)).toEqual([
      [0, 4, 'linear'],
      [12, 4, 'linear'],
      [16, 0, 'jump'],
    ]);
  });

  it.each([
    { name: 'a dancer who stays put', keyframes: [key(0, 3)], stepId: 2, otherStepId: 4 },
    {
      name: 'a step with itself',
      keyframes: [key(0, 0), key(8, 2, 'jump')],
      stepId: 2,
      otherStepId: 2,
    },
  ])('changes nothing for $name', ({ keyframes, stepId, otherStepId }) => {
    expect(swappedOf(keyframes, stepId, otherStepId)).toBeNull();
  });
});
