import { describe, expect, it } from 'vitest';
import type { TimedKeyframe } from '../models/choreography-motion';
import type { MusicSegment } from '../models/music-timeline';
import type { PictureStep, StepPicture } from './step-pictures';
import { pictureTrackOf, pictureTracksOf, stepPicturesOf } from './step-pictures';

const key = (
  seconds: number,
  rightMetres: number,
  backMetres: number,
  bend: [number, number] | null = null,
): TimedKeyframe => ({
  seconds,
  position: { rightMetres, backMetres },
  bend: bend === null ? null : { rightMetres: bend[0], backMetres: bend[1] },
  easing: 'linear',
  facingDegrees: null,
});

const step = (stepId: number, start: number, end: number): PictureStep => ({
  stepId,
  range: { start, end },
});

const stepPicture = (stepId: number, wayStart: number, at: number): StepPicture => ({
  stepId,
  wayStart,
  at,
});

const opening = (at: number): StepPicture => ({ stepId: null, wayStart: null, at });

const placesOf = (keyframes: readonly TimedKeyframe[]): [number, number, number][] =>
  keyframes.map((keyframe) => [
    keyframe.seconds,
    keyframe.position.rightMetres,
    keyframe.position.backMetres,
  ]);

describe('stepPicturesOf', () => {
  it('starts with the opening at the first step and ends every step with its picture', () => {
    expect(stepPicturesOf([step(7, 6, 9), step(5, 1, 4)])).toEqual([
      { stepId: null, wayStart: null, at: 1 },
      { stepId: 5, wayStart: 1, at: 4 },
      { stepId: 7, wayStart: 6, at: 9 },
    ]);
  });

  it('has no pictures without steps', () => {
    expect(stepPicturesOf([])).toEqual([]);
  });
});

describe('pictureTrackOf', () => {
  it.each([
    {
      case: 'a dancer without any place stands there from the start',
      keyframes: [],
      picture: stepPicture(2, 4, 8),
      expected: [[8, 1, 2]],
    },
    {
      case: 'the way of the step starts where the previous step ended',
      keyframes: [key(0, 0, 0), key(4, 2, 2)],
      picture: stepPicture(2, 4, 8),
      expected: [
        [0, 0, 0],
        [4, 2, 2],
        [8, 1, 2],
      ],
    },
    {
      case: 'editing the first step keeps the opening',
      keyframes: [key(4, 3, 3)],
      picture: stepPicture(1, 0, 4),
      expected: [
        [0, 3, 3],
        [4, 1, 2],
      ],
    },
    {
      case: 'the own picture of the step is moved',
      keyframes: [key(0, 0, 0), key(4, 2, 2), key(8, 3, 3), key(12, 0, 0)],
      picture: stepPicture(2, 4, 8),
      expected: [
        [0, 0, 0],
        [4, 2, 2],
        [8, 1, 2],
        [12, 0, 0],
      ],
    },
    {
      case: 'a drawn way inside the step becomes straight',
      keyframes: [key(4, 2, 2), key(5, 4, 4), key(6, 5, 1), key(8, 3, 3, [4, 4])],
      picture: stepPicture(2, 4, 8),
      expected: [
        [4, 2, 2],
        [8, 1, 2],
      ],
    },
  ])('places a step picture: $case', ({ keyframes, picture, expected }) => {
    const touching = [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12)];

    expect(
      placesOf(pictureTrackOf(keyframes, picture, touching, { rightMetres: 1, backMetres: 2 })),
    ).toEqual(expected);
  });

  it('lets later steps without their own picture hold the new one and moves only in the next own step', () => {
    const steps = [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12), step(4, 12, 16)];
    const keyframes = [key(0, 0, 0), key(4, 2, 2), key(16, 5, 5)];

    expect(
      placesOf(
        pictureTrackOf(keyframes, stepPicture(1, 0, 4), steps, { rightMetres: 1, backMetres: 1 }),
      ),
    ).toEqual([
      [0, 0, 0],
      [4, 1, 1],
      [12, 1, 1],
      [16, 5, 5],
    ]);
  });

  it('keeps later steps holding when the picture is placed again', () => {
    const steps = [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12), step(4, 12, 16)];
    const keyframes = [key(0, 0, 0), key(4, 1, 1), key(12, 1, 1), key(16, 5, 5)];

    expect(
      placesOf(
        pictureTrackOf(keyframes, stepPicture(1, 0, 4), steps, { rightMetres: 2, backMetres: 2 }),
      ),
    ).toEqual([
      [0, 0, 0],
      [4, 2, 2],
      [12, 2, 2],
      [16, 5, 5],
    ]);
  });

  it('carries the hold through music without steps', () => {
    const steps = [step(1, 0, 4), step(2, 6, 10)];
    const keyframes = [key(0, 0, 0), key(4, 2, 2), key(6, 2, 2), key(10, 3, 3)];

    expect(
      placesOf(
        pictureTrackOf(keyframes, stepPicture(1, 0, 4), steps, { rightMetres: 1, backMetres: 1 }),
      ),
    ).toEqual([
      [0, 0, 0],
      [4, 1, 1],
      [6, 1, 1],
      [10, 3, 3],
    ]);
  });

  it('carries the hold to the end of the dance after the last own picture', () => {
    const touching = [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12)];
    const keyframes = [key(4, 0, 0), key(8, 2, 2), key(12, 2, 2), key(20, 2, 2)];

    expect(
      placesOf(
        pictureTrackOf(keyframes, stepPicture(2, 4, 8), touching, {
          rightMetres: 1,
          backMetres: 1,
        }),
      ),
    ).toEqual([
      [4, 0, 0],
      [8, 1, 1],
      [12, 1, 1],
      [20, 1, 1],
    ]);
  });

  it.each([
    {
      case: 'the music before the first step holds the opening',
      steps: [step(1, 2, 6), step(2, 6, 10)],
      keyframes: [key(0, 3, 3), key(2, 3, 3), key(6, 4, 4)],
      at: 2,
      expected: [
        [0, 1, 1],
        [2, 1, 1],
        [6, 4, 4],
      ],
    },
    {
      case: 'a later own picture keeps its place and its way starts at its own step',
      steps: [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12)],
      keyframes: [key(12, 4, 4)],
      at: 0,
      expected: [
        [0, 1, 1],
        [8, 1, 1],
        [12, 4, 4],
      ],
    },
  ])('places the opening: $case', ({ steps, keyframes, at, expected }) => {
    expect(
      placesOf(pictureTrackOf(keyframes, opening(at), steps, { rightMetres: 1, backMetres: 1 })),
    ).toEqual(expected);
  });
});

describe('pictureTracksOf', () => {
  const song = (
    mediaItemId: number,
    sourceStart: number,
    sourceEnd: number,
    timelineStart: number,
  ): MusicSegment => ({
    songId: mediaItemId,
    mediaItemId,
    audioUrl: '/a',
    peaksUrl: '/p',
    audible: true,
    sourceStart,
    sourceEnd,
    timelineStart,
    timelineEnd: timelineStart + sourceEnd - sourceStart,
    beats: [],
  });

  it.each([
    {
      case: 'a step end on a song border stays in the song the step ends in',
      picture: stepPicture(1, 0, 30),
      steps: [step(1, 0, 30), step(2, 30, 50)],
      expected: { sourceMediaItemId: 11, seconds: 40 },
    },
    {
      case: 'the opening on a song border lies in the song the first step starts in',
      picture: opening(30),
      steps: [step(2, 30, 50)],
      expected: { sourceMediaItemId: 12, seconds: 5 },
    },
  ])('anchors the picture on the music: $case', ({ picture, steps, expected }) => {
    const tracks = pictureTracksOf(
      [],
      [{ spotId: 7, keyframes: [] }],
      picture,
      steps,
      new Map([[7, { rightMetres: 1, backMetres: 1 }]]),
      {
        segments: [song(11, 10, 40, 0), song(12, 5, 25, 30)],
        stage: { widthMetres: 10, depthMetres: 8 },
      },
    );

    expect(
      tracks[7]?.map((keyframe) => ({
        sourceMediaItemId: keyframe.sourceMediaItemId,
        seconds: keyframe.seconds,
      })),
    ).toEqual([expected]);
  });
});
