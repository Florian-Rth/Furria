import { describe, expect, it } from 'vitest';
import type { TimedKeyframe } from '../models/choreography-motion';
import { poseAt } from '../models/choreography-motion';
import type { PictureStep, StepPicture } from './step-pictures';
import type { WaySample } from './step-ways';
import { drawnTrackOf, facedTrackOf, straightTrackOf } from './step-ways';

const key = (
  seconds: number,
  rightMetres: number,
  backMetres: number,
  facingDegrees: number | null = null,
): TimedKeyframe => ({
  seconds,
  position: { rightMetres, backMetres },
  bend: null,
  easing: 'linear',
  facingDegrees,
});

const step = (stepId: number, start: number, end: number): PictureStep => ({
  stepId,
  range: { start, end },
});

const steps = [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12), step(4, 12, 16)];
const third: StepPicture = { stepId: 3, at: 8, walkRoom: { start: 4, end: 8 } };
const wholeRoom = { start: 4, end: 8 };

const drawing = (
  from: number,
  to: number,
  place: (share: number) => [number, number],
  pieces = 40,
): WaySample[] =>
  Array.from({ length: pieces + 1 }, (_, index) => {
    const share = index / pieces;
    const [rightMetres, backMetres] = place(share);

    return { seconds: from + (to - from) * share, point: { rightMetres, backMetres } };
  });

const placesOf = (keyframes: readonly TimedKeyframe[]): [number, number, number][] =>
  keyframes.map((keyframe) => [
    keyframe.seconds,
    keyframe.position.rightMetres,
    keyframe.position.backMetres,
  ]);

const pointAt = (keyframes: readonly TimedKeyframe[], seconds: number): [number, number] => {
  const pose = poseAt({ spotId: 1, keyframes }, seconds);

  return [pose?.position.rightMetres ?? Number.NaN, pose?.position.backMetres ?? Number.NaN];
};

const startingAtOrigin = [key(0, 0, 0), key(4, 0, 0), key(8, 2, 2), key(16, 2, 2)];

describe('drawnTrackOf', () => {
  it('turns a straight stroke over the whole step into one soft straight way', () => {
    const track = drawnTrackOf(
      startingAtOrigin,
      third,
      steps,
      drawing(4, 8, (share) => [3 * share, 0]),
      wholeRoom,
    );

    expect(placesOf(track)).toEqual([
      [0, 0, 0],
      [4, 0, 0],
      [8, 3, 0],
      [16, 3, 0],
    ]);
    expect(track[2]).toMatchObject({ bend: null, easing: 'easeInOut' });
  });

  it('keeps an arc as a bent way through the drawn middle', () => {
    const arc = (share: number): [number, number] => [4 * share, Math.sin(Math.PI * share)];
    const track = drawnTrackOf(startingAtOrigin, third, steps, drawing(4, 8, arc), wholeRoom);
    const end = track.find((keyframe) => keyframe.seconds === 8);

    expect(placesOf(track).map(([seconds]) => seconds)).toEqual([0, 4, 8, 16]);
    expect(end?.bend?.rightMetres).toBeCloseTo(2, 1);
    expect(end?.bend?.backMetres).toBeCloseTo(1, 1);
  });

  it('follows a winding stroke closely with several soft pieces', () => {
    const winding = (share: number): [number, number] => [4 * share, Math.sin(4 * Math.PI * share)];
    const samples = drawing(4, 8, winding);
    const track = drawnTrackOf(startingAtOrigin, third, steps, samples, wholeRoom);
    const way = Array.from({ length: 401 }, (_, index) => pointAt(track, 4 + index / 100));
    const missOf = (sample: WaySample): number =>
      Math.min(
        ...way.map(([right, back]) =>
          Math.hypot(right - sample.point.rightMetres, back - sample.point.backMetres),
        ),
      );

    expect(
      track.filter((keyframe) => keyframe.seconds > 4 && keyframe.seconds < 8).length,
    ).toBeGreaterThan(1);
    expect(Math.max(...samples.map(missOf))).toBeLessThan(0.2);
  });

  it('keeps a pause in the stroke and starts and stops softly around it', () => {
    const paused = (share: number): [number, number] => {
      if (share < 0.25) {
        return [8 * share, 0];
      }

      return share < 0.75 ? [2, 0] : [2 + 8 * (share - 0.75), 0];
    };
    const track = drawnTrackOf(startingAtOrigin, third, steps, drawing(4, 8, paused), wholeRoom);
    const way = track.filter((keyframe) => keyframe.seconds > 4 && keyframe.seconds <= 8);

    expect(placesOf(way)).toEqual([
      [5, 2, 0],
      [7, 2, 0],
      [8, 4, 0],
    ]);
    expect(way.map((keyframe) => keyframe.easing)).toEqual(['easeInOut', 'linear', 'easeInOut']);
  });

  it('stretches a stroke that stops early so the walk ends on the window end', () => {
    const track = drawnTrackOf(
      startingAtOrigin,
      third,
      steps,
      [
        ...drawing(4, 6, (share) => [2 * share, 0], 20),
        { seconds: 7, point: { rightMetres: 2, backMetres: 0 } },
      ],
      wholeRoom,
    );

    expect(placesOf(track)).toEqual([
      [0, 0, 0],
      [4, 0, 0],
      [8, 2, 0],
      [16, 2, 0],
    ]);
  });

  it('draws only inside the walk window, from the place at its start', () => {
    const standing = [key(0, 0, 0), key(8, 0, 0), key(16, 0, 0)];
    const track = drawnTrackOf(
      standing,
      third,
      steps,
      drawing(5, 7, (share) => [2 * share, 0], 20),
      { start: 5, end: 7 },
    );

    expect(placesOf(track)).toEqual([
      [0, 0, 0],
      [5, 0, 0],
      [7, 2, 0],
      [8, 2, 0],
      [16, 2, 0],
    ]);
    expect(track.map((keyframe) => keyframe.easing)).toEqual([
      'linear',
      'linear',
      'easeInOut',
      'linear',
      'linear',
    ]);
  });

  it('places the arrival on the grid and lets later steps without a picture hold it', () => {
    const track = drawnTrackOf(
      startingAtOrigin,
      third,
      steps,
      drawing(4, 8, (share) => [1.13 * share, 0.61 * share]),
      wholeRoom,
    );

    expect(placesOf(track).at(-2)).toEqual([8, 1.25, 0.5]);
    expect(placesOf(track).at(-1)).toEqual([16, 1.25, 0.5]);
  });

  it.each([
    {
      case: 'a finger that never moves',
      picture: third,
      samples: drawing(4, 8, () => [0, 0]),
      window: wholeRoom,
    },
    {
      case: 'a stroke on the first step',
      picture: { stepId: 1, at: 0, walkRoom: null },
      samples: drawing(0, 0, (share) => [share, 0]),
      window: wholeRoom,
    },
    {
      case: 'a window reaching into the step',
      picture: third,
      samples: drawing(6, 10, (share) => [share, 0]),
      window: { start: 6, end: 10 },
    },
  ])('leaves the way as it was for $case', ({ picture, samples, window }) => {
    expect(drawnTrackOf(startingAtOrigin, picture, steps, samples, window)).toEqual(
      startingAtOrigin,
    );
  });

  it('turns the dancer gradually towards the facing at the end of the walk', () => {
    const facing = [key(4, 0, 0, 0), key(8, 2, 2, 90)];
    const paused = (share: number): [number, number] => {
      if (share < 0.25) {
        return [8 * share, 0];
      }

      return share < 0.75 ? [2, 0] : [2 + 8 * (share - 0.75), 0];
    };
    const track = drawnTrackOf(facing, third, steps, drawing(4, 8, paused), wholeRoom);

    expect(track.map((keyframe) => keyframe.facingDegrees)).toEqual([0, 22.5, 67.5, 90]);
  });
});

describe('straightTrackOf', () => {
  it('drops the drawn way inside the step and keeps where the step starts and ends', () => {
    const drawn: TimedKeyframe[] = [
      key(4, 0, 0),
      key(5, 1, 1),
      { ...key(8, 2, 2), bend: { rightMetres: 3, backMetres: 0 }, easing: 'easeOut' },
      key(12, 2, 2),
    ];
    const track = straightTrackOf(drawn, third);

    expect(placesOf(track)).toEqual([
      [4, 0, 0],
      [8, 2, 2],
      [12, 2, 2],
    ]);
    expect(track[1]).toMatchObject({ bend: null, easing: 'easeInOut' });
  });
});

describe('facedTrackOf', () => {
  const facingsOf = (keyframes: readonly TimedKeyframe[]): [number, number | null][] =>
    keyframes.map((keyframe) => [keyframe.seconds, keyframe.facingDegrees]);

  it('faces the dancer at the end of the step and through the steps that hold it', () => {
    const keyframes = [key(4, 0, 0, 0), key(8, 2, 2, 0), key(12, 2, 2, 0), key(16, 4, 4, 0)];

    expect(facingsOf(facedTrackOf(keyframes, third, steps, 90))).toEqual([
      [4, 0],
      [8, 90],
      [12, 90],
      [16, 90],
    ]);
  });

  it('stops at a later step that turns on its own', () => {
    const keyframes = [key(4, 0, 0, 0), key(8, 2, 2, 0), key(12, 2, 2, 180), key(16, 2, 2, 180)];

    expect(facingsOf(facedTrackOf(keyframes, third, steps, 90))).toEqual([
      [4, 0],
      [8, 90],
      [12, 180],
      [16, 180],
    ]);
  });

  it('holds the new facing up to a later step that turns on its own', () => {
    const keyframes = [key(4, 0, 0, 0), key(8, 2, 2, 0), key(16, 2, 2, 180)];

    expect(facingsOf(facedTrackOf(keyframes, third, steps, 90))).toEqual([
      [4, 0],
      [8, 90],
      [12, 90],
      [16, 180],
    ]);
  });

  it('turns the keys of a drawn way gradually', () => {
    const keyframes = [key(4, 0, 0, 0), key(6, 1, 0, 0), key(8, 2, 0, 0)];

    expect(facingsOf(facedTrackOf(keyframes, third, steps, 90))).toEqual([
      [4, 0],
      [6, 45],
      [8, 90],
    ]);
  });

  it.each([
    { case: 'without a keyframe there', keyframes: [key(0, 0, 0, 0)] },
    { case: 'with a standing keyframe there', keyframes: [key(0, 0, 0, 0), key(8, 0, 0, 0)] },
  ])('turns a dancer without a walk at once where the step starts, $case', ({ keyframes }) => {
    const track = facedTrackOf(keyframes, third, steps, 90);

    expect([facingsOf(track), poseAt({ spotId: 1, keyframes: track }, 7.9)?.facingDegrees]).toEqual(
      [
        [
          [0, 0],
          [8, 90],
        ],
        0,
      ],
    );
  });

  it('faces the first step and the music before it', () => {
    const keyframes = [key(0, 0, 0, 0), key(2, 0, 0, 0), key(6, 1, 1, 180)];
    const first: StepPicture = { stepId: 1, at: 2, walkRoom: null };

    expect(
      facingsOf(facedTrackOf(keyframes, first, [step(1, 2, 6), step(2, 6, 10)], null)),
    ).toEqual([
      [0, null],
      [2, null],
      [6, 180],
    ]);
  });
});
