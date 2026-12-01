import type { TimedKeyframe } from '@furria/studio/choreography-motion';
import type { MusicSegment } from '@furria/studio/music-timeline';
import {
  anchorAt,
  anchoredTrackOf,
  distributedOf,
  presetPointsOf,
} from '@furria/studio/studio-formation';
import type { Keyframe } from '@furria/studio/studio-schemas';
import { describe, expect, it } from 'vitest';

const stage = { widthMetres: 10, depthMetres: 8 };

const point = (right: number, back: number) => ({ rightMetres: right, backMetres: back });

const key = (seconds: number, right: number, back: number): TimedKeyframe => ({
  seconds,
  position: point(right, back),
  bend: null,
  easing: 'linear',
  facingDegrees: null,
});

const segment = (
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

const mix = [segment(11, 10, 40, 0), segment(12, 5, 25, 30)];

describe('presetPointsOf', () => {
  it('squeezes a long line so it stays a metre off the sides', () => {
    const points = presetPointsOf('line', 9, stage);

    expect([points[0]?.rightMetres, points.at(-1)?.rightMetres]).toEqual([-4, 4]);
  });

  it('builds a block in rows from the front, centring a short last row', () => {
    expect(presetPointsOf('block', 3, stage)).toEqual([
      point(-0.75, 3.25),
      point(0.75, 3.25),
      point(0, 4.75),
    ]);
  });
});

describe('distributedOf', () => {
  it.each([
    {
      case: 'spaces the spots evenly between the outer ones, keeping their order',
      points: [point(4, 1), point(-4, 2), point(3, 3)],
      axis: 'across' as const,
      room: stage,
      expected: [point(4, 1), point(-4, 2), point(0, 3)],
    },
    {
      case: 'spreads spots that share a column around it instead of stacking them',
      points: [point(1, 1), point(1, 3), point(1, 2)],
      axis: 'across' as const,
      room: stage,
      expected: [point(-0.5, 1), point(1, 3), point(2.5, 2)],
    },
    {
      case: 'keeps a spread row off the stage edge',
      points: [point(4.5, 1), point(4.5, 2)],
      axis: 'across' as const,
      room: stage,
      expected: [point(2.5, 1), point(4, 2)],
    },
    {
      case: 'spreads a row in depth that stood too close behind the front',
      points: [point(0, 2), point(1, 2), point(2, 2)],
      axis: 'deep' as const,
      room: stage,
      expected: [point(0, 1), point(1, 2.5), point(2, 4)],
    },
    {
      case: 'closes the spacing up rather than stack when the stage is too narrow',
      points: [point(0, 1), point(0, 2), point(0, 3), point(0, 4), point(0, 5)],
      axis: 'across' as const,
      room: { widthMetres: 4, depthMetres: 8 },
      expected: [point(-1, 1), point(-0.5, 2), point(0, 3), point(0.5, 4), point(1, 5)],
    },
  ])('$case', ({ points, axis, room, expected }) => {
    expect(distributedOf(points, axis, room)).toEqual(expected);
  });
});

describe('anchorAt', () => {
  it.each([
    [30, { sourceMediaItemId: 12, seconds: 5 }],
    [51, null],
  ])('places timeline second %s on its song', (seconds, expected) => {
    expect(anchorAt(mix, seconds)).toEqual(expected);
  });
});

describe('anchoredTrackOf', () => {
  const stored = (mediaItemId: number, seconds: number): Keyframe => ({
    sourceMediaItemId: mediaItemId,
    seconds,
    position: point(0, 0),
    bend: null,
    easing: 'linear',
    facingDegrees: null,
  });

  it('anchors the edited keyframes and keeps those whose music is gone', () => {
    const track = anchoredTrackOf(
      [stored(11, 12), stored(11, 2), stored(99, 3)],
      [{ ...key(5, 7, -1), facingDegrees: -90 }],
      mix,
      stage,
    );

    expect(track).toEqual([
      { ...stored(11, 15), position: point(5, 0), facingDegrees: 270 },
      stored(11, 2),
      stored(99, 3),
    ]);
  });

  it.each([
    { case: 'a step ends there', stepEnds: [30], expected: stored(11, 40) },
    { case: 'only a step starts there', stepEnds: [], expected: stored(12, 5) },
  ])(
    'anchors a keyframe on a song border in the song that holds it when $case',
    ({ stepEnds, expected }) => {
      expect(anchoredTrackOf([], [key(30, 0, 0)], mix, stage, stepEnds)).toEqual([expected]);
    },
  );
});
