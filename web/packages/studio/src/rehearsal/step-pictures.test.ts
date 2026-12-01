import { describe, expect, it } from 'vitest';
import type { KeyframeEasing, TimedKeyframe } from '../models/choreography-motion';
import type { MusicSegment } from '../models/music-timeline';
import type { PictureStep, StepPicture } from './step-pictures';
import { pictureTrackOf, pictureTracksOf, stepPicturesOf } from './step-pictures';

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

const step = (stepId: number, start: number, end: number): PictureStep => ({
  stepId,
  range: { start, end },
});

const picture = (stepId: number | null, at: number, roomStart: number | null): StepPicture => ({
  stepId,
  at,
  walkRoom: roomStart === null ? null : { start: roomStart, end: at },
});

const placesOf = (keyframes: readonly TimedKeyframe[]): [number, number, number][] =>
  keyframes.map((keyframe) => [
    keyframe.seconds,
    keyframe.position.rightMetres,
    keyframe.position.backMetres,
  ]);

const easingsOf = (keyframes: readonly TimedKeyframe[]): KeyframeEasing[] =>
  keyframes.map((keyframe) => keyframe.easing);

const touching = [step(1, 0, 4), step(2, 4, 8), step(3, 8, 12), step(4, 12, 16)];

describe('stepPicturesOf', () => {
  it('pictures where every step starts, walked into during the step before, and where the dance ends', () => {
    expect(stepPicturesOf([step(7, 6, 9), step(5, 1, 4)])).toEqual([
      { stepId: 5, at: 1, walkRoom: null },
      { stepId: 7, at: 6, walkRoom: { start: 1, end: 6 } },
      { stepId: null, at: 9, walkRoom: { start: 6, end: 9 } },
    ]);
  });

  it('has no pictures without steps', () => {
    expect(stepPicturesOf([])).toEqual([]);
  });
});

describe('pictureTrackOf', () => {
  const place = { rightMetres: 1, backMetres: 2 };

  it.each([
    {
      case: 'a dancer without any place stands there from the start',
      keyframes: [],
      expected: [[4, 1, 2]],
      easings: ['jump'],
    },
    {
      case: 'without a walk the dancer switches places where the step starts',
      keyframes: [key(0, 0, 0), key(4, 0, 0)],
      expected: [
        [0, 0, 0],
        [4, 1, 2],
      ],
      easings: ['linear', 'jump'],
    },
    {
      case: 'a walk keeps its drawn waypoints and moves only its arrival and hold',
      keyframes: [key(0, 0, 0), key(1, 0, 0), key(2, 1, 1), key(3, 2, 2), key(4, 2, 2)],
      expected: [
        [0, 0, 0],
        [1, 0, 0],
        [2, 1, 1],
        [3, 1, 2],
        [4, 1, 2],
      ],
      easings: ['linear', 'linear', 'easeIn', 'easeOut', 'linear'],
    },
    {
      case: 'a walk arriving early gets its hold where the step starts',
      keyframes: [key(0, 0, 0), key(1, 0, 0), key(3, 2, 2)],
      expected: [
        [0, 0, 0],
        [1, 0, 0],
        [3, 1, 2],
        [4, 1, 2],
      ],
      easings: ['linear', 'linear', 'easeInOut', 'linear'],
    },
    {
      case: 'a straight arrival eases in and out whatever easing it had before',
      keyframes: [key(0, 0, 0), key(4, 2, 2, 'linear')],
      expected: [
        [0, 0, 0],
        [4, 1, 2],
      ],
      easings: ['linear', 'easeInOut'],
    },
  ])('places the start of a step: $case', ({ keyframes, expected, easings }) => {
    const track = pictureTrackOf(keyframes, picture(2, 4, 0), touching, place);

    expect([placesOf(track), easingsOf(track)]).toEqual([expected, easings]);
  });

  it.each([
    {
      case: 'up to the next switch',
      keyframes: [key(0, 0, 0), key(4, 2, 2, 'jump'), key(9, 2, 2), key(16, 5, 5, 'jump')],
      expected: [
        [0, 0, 0],
        [4, 1, 1],
        [9, 1, 1],
        [16, 5, 5],
      ],
    },
    {
      case: 'up to where the next walk starts, which then starts from the new place',
      keyframes: [key(0, 0, 0), key(4, 2, 2, 'jump'), key(14, 5, 5, 'easeInOut')],
      expected: [
        [0, 0, 0],
        [4, 1, 1],
        [12, 1, 1],
        [14, 5, 5],
      ],
    },
    {
      case: 'to the end of the dance after the last own picture',
      keyframes: [key(0, 0, 0), key(4, 2, 2, 'jump'), key(8, 2, 2), key(20, 2, 2)],
      expected: [
        [0, 0, 0],
        [4, 1, 1],
        [8, 1, 1],
        [20, 1, 1],
      ],
    },
  ])(
    'lets later steps without their own picture hold the new place $case',
    ({ keyframes, expected }) => {
      expect(
        placesOf(
          pictureTrackOf(keyframes, picture(2, 4, 0), touching, { rightMetres: 1, backMetres: 1 }),
        ),
      ).toEqual(expected);
    },
  );

  it('carries the hold through music without steps', () => {
    const steps = [step(1, 0, 4), step(2, 6, 10)];
    const keyframes = [key(0, 0, 0), key(5, 0, 0), key(6, 2, 2, 'jump')];

    expect(
      placesOf(
        pictureTrackOf(keyframes, picture(1, 0, null), steps, { rightMetres: 1, backMetres: 1 }),
      ),
    ).toEqual([
      [0, 1, 1],
      [5, 1, 1],
      [6, 2, 2],
    ]);
  });

  it('lets the music before the first step hold the place of the first step', () => {
    const steps = [step(1, 2, 6), step(2, 6, 10)];
    const keyframes = [key(0, 3, 3), key(2, 3, 3), key(6, 4, 4)];
    const track = pictureTrackOf(keyframes, picture(1, 2, null), steps, {
      rightMetres: 1,
      backMetres: 1,
    });

    expect([placesOf(track), easingsOf(track)]).toEqual([
      [
        [0, 1, 1],
        [2, 1, 1],
        [6, 4, 4],
      ],
      ['linear', 'linear', 'linear'],
    ]);
  });

  it('places the end of the dance like a step start', () => {
    const steps = [step(1, 0, 4), step(2, 4, 8)];
    const track = pictureTrackOf([key(0, 0, 0), key(4, 0, 0)], picture(null, 8, 4), steps, {
      rightMetres: 1,
      backMetres: 1,
    });

    expect([placesOf(track), easingsOf(track)]).toEqual([
      [
        [0, 0, 0],
        [4, 0, 0],
        [8, 1, 1],
      ],
      ['linear', 'linear', 'jump'],
    ]);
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
      case: 'a step start on a song border lies in the song the step starts in',
      picture: picture(2, 30, 0),
      steps: [step(1, 0, 30), step(2, 30, 50)],
      expected: { sourceMediaItemId: 12, seconds: 5 },
    },
    {
      case: 'the end of the dance on a song border stays in the song the dance ends in',
      picture: picture(null, 30, 0),
      steps: [step(1, 0, 30)],
      expected: { sourceMediaItemId: 11, seconds: 40 },
    },
  ])('anchors the picture on the music: $case', ({ picture: placed, steps, expected }) => {
    const tracks = pictureTracksOf(
      [],
      [{ spotId: 7, keyframes: [] }],
      placed,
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
