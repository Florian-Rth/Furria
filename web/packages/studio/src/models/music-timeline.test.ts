import { describe, expect, it } from 'vitest';
import type { BeatSection, MusicSegment } from './music-timeline';
import {
  barOneAtOf,
  barOneShiftedOf,
  beatSecondsOf,
  countMarksOf,
  musicSegmentsOf,
  partRangeOf,
  segmentAt,
  tempoScaledOf,
  tempoThroughOf,
  timelineSecondsOf,
} from './music-timeline';
import type { Studio, StudioPart, StudioStep } from './studio-schemas';

const urls = { normalised: '/n', preview: '/p', peaks: '/k' };

const song = (
  songId: number,
  mediaItemId: number,
  position: number,
  startSeconds: number,
  endSeconds: number,
) => ({
  songId,
  mediaItemId,
  position,
  startSeconds,
  endSeconds,
  firstBeatSeconds: 0.5,
  tempoBpm: 120,
  analysedFirstBeatSeconds: 0.5,
  analysedTempoBpm: 120,
  state: 'ready' as const,
  durationSeconds: 90,
  fileName: 'song.mp3',
  name: null,
  urls,
});

const studio = (patch: Partial<Studio>): Studio => ({
  music: { lengthSeconds: 0 },
  songs: [],
  steps: [],
  parts: [],
  spots: [],
  videos: [],
  choreography: null,
  stage: null,
  ...patch,
});

const gridOf = (firstBeatSeconds: number, tempoBpm: number): BeatSection[] => [
  { sourceStart: 0, sourceEnd: 1000, firstBeatSeconds, tempoBpm },
];

const segment = (patch: Partial<MusicSegment>): MusicSegment => ({
  songId: 1,
  mediaItemId: 1,
  audioUrl: '/a',
  peaksUrl: '/k',
  audible: true,
  sourceStart: 10,
  sourceEnd: 30,
  timelineStart: 0,
  timelineEnd: 20,
  beats: gridOf(0.5, 120),
  ...patch,
});

const mix = [
  segment({}),
  segment({
    mediaItemId: 2,
    sourceStart: 5,
    sourceEnd: 15,
    timelineStart: 20,
    timelineEnd: 30,
    beats: gridOf(1, 60),
  }),
];

const step = (
  stepId: number,
  startSeconds: number | null,
  endSeconds: number | null,
): StudioStep => ({
  stepId,
  name: `Schritt ${stepId}`,
  startSeconds,
  endSeconds,
  placement: startSeconds === null ? 'cutAway' : 'onTimeline',
  endPlacement: endSeconds === null ? 'cutAway' : 'onTimeline',
  startAnchor: null,
  endAnchor: null,
  startNeedsCheck: false,
  endNeedsCheck: false,
});

describe('musicSegmentsOf', () => {
  it('plays the songs in their order, each from its own cut, the halves of one file apart', () => {
    const segments = musicSegmentsOf(
      studio({
        songs: [song(12, 3, 2, 14.5, 20), song(11, 3, 0, 2, 10), song(13, 7, 1, 0, 5)],
      }),
    );

    expect(
      segments.map((placed) => [
        placed.songId,
        placed.mediaItemId,
        placed.sourceStart,
        placed.timelineStart,
        placed.timelineEnd,
      ]),
    ).toEqual([
      [11, 3, 2, 0, 8],
      [13, 7, 0, 8, 13],
      [12, 3, 14.5, 13, 18.5],
    ]);
  });
});

describe('timelineSecondsOf', () => {
  it.each([
    [{ sourceMediaItemId: 2, seconds: 15 }, 30],
    [{ sourceMediaItemId: 1, seconds: 31 }, null],
  ])('places %o at %s', (anchor, expected) => {
    expect(timelineSecondsOf(mix, anchor)).toBe(expected);
  });

  const halvesApart = [
    segment({ songId: 1, sourceStart: 0, sourceEnd: 10, timelineStart: 0, timelineEnd: 10 }),
    segment({ songId: 3, mediaItemId: 2, timelineStart: 10, timelineEnd: 30 }),
    segment({ songId: 2, sourceStart: 10, sourceEnd: 25, timelineStart: 30, timelineEnd: 45 }),
  ];

  it.each([
    ['the shared border to the later half', 10, 30],
    ['inside the later half', 12, 32],
    ['the end of the file in the later half', 25, 45],
    ['inside the earlier half', 4, 4],
  ])('places a moment of a file split in halves apart at %s', (_, seconds, expected) => {
    expect(timelineSecondsOf(halvesApart, { sourceMediaItemId: 1, seconds })).toBe(expected);
  });
});

describe('segmentAt', () => {
  it.each([
    [19.99, 1],
    [20, 2],
  ])('plays the song of %s seconds', (seconds, expected) => {
    expect(segmentAt(mix, seconds)?.mediaItemId ?? null).toBe(expected);
  });
});

describe('countMarksOf', () => {
  it('marks every beat inside the cut on the timeline with its count', () => {
    const marks = countMarksOf([
      segment({ sourceStart: 10, sourceEnd: 12, beats: gridOf(0.5, 120) }),
      segment({
        mediaItemId: 2,
        sourceStart: 0,
        sourceEnd: 1.5,
        timelineStart: 2,
        timelineEnd: 3.5,
        beats: gridOf(0, 60),
      }),
    ]);

    expect(marks).toEqual([
      { seconds: 0, count: 4 },
      { seconds: 0.5, count: 5 },
      { seconds: 1, count: 6 },
      { seconds: 1.5, count: 7 },
      { seconds: 2, count: 1 },
      { seconds: 3, count: 2 },
    ]);
  });
});

describe('beatSecondsOf', () => {
  it('keeps the beats before the first one that counts do not mark', () => {
    const beats = beatSecondsOf([
      segment({ sourceStart: 0, sourceEnd: 2, timelineEnd: 2, beats: gridOf(1, 120) }),
    ]);
    const counted = countMarksOf([
      segment({ sourceStart: 0, sourceEnd: 2, timelineEnd: 2, beats: gridOf(1, 120) }),
    ]).map((mark) => mark.seconds);

    expect({ beats, counted }).toEqual({ beats: [0, 0.5, 1, 1.5], counted: [1, 1.5] });
  });
});

describe('partRangeOf', () => {
  const part = (stepIds: number[]): StudioPart => ({
    partId: 1,
    name: 'Marsch',
    firstStepId: stepIds[0] ?? 0,
    lastStepId: stepIds.at(-1) ?? 0,
    stepIds,
    adrift: false,
  });
  const steps = [step(1, 0, 8), step(2, 8, 16), step(3, null, null)];

  it.each([
    [[2, 3], { start: 8, end: 16 }],
    [[3], null],
  ])('spans steps %o as %o', (stepIds, expected) => {
    expect(partRangeOf(part(stepIds), steps)).toEqual(expected);
  });
});

describe('barOneAtOf', () => {
  it.each<{ label: string; seconds: number; barOne: number | null }>([
    { label: 'the next beat', seconds: 1.5, barOne: 1.5 },
    { label: 'the nearest beat to the line', seconds: 1.4, barOne: 1.5 },
    { label: 'a later eight back to the earliest such beat', seconds: 9.5, barOne: 1.5 },
    { label: 'a beat before the first one', seconds: 0.5, barOne: 0.5 },
    { label: 'nothing when the beat is already a one', seconds: 9, barOne: null },
  ])('makes $label the one', ({ seconds, barOne }) => {
    expect(barOneAtOf({ firstBeatSeconds: 1, tempoBpm: 120 }, seconds)).toBe(barOne);
  });

  it('has no one without a beat grid', () => {
    expect(barOneAtOf({ firstBeatSeconds: 1, tempoBpm: null }, 1.5)).toBeNull();
  });
});

describe('barOneShiftedOf', () => {
  it.each<{ label: string; first: number; step: -1 | 1; barOne: number }>([
    { label: 'one count later', first: 1, step: 1, barOne: 1.5 },
    { label: 'one count earlier', first: 1, step: -1, barOne: 0.5 },
    {
      label: 'to the next eight when the earlier beat lies before the music',
      first: 0.2,
      step: -1,
      barOne: 3.7,
    },
  ])('moves the one $label', ({ first, step, barOne }) => {
    expect(barOneShiftedOf({ firstBeatSeconds: first, tempoBpm: 120 }, step)).toBeCloseTo(barOne);
  });
});

describe('tempoThroughOf', () => {
  it.each<{ label: string; later: number; tempo: number | null }>([
    { label: 'a slightly faster tempo for a one that came early', later: 40.8, tempo: 120.6 },
    { label: 'a slightly slower tempo for a one that came late', later: 41.4, tempo: 118.8 },
    { label: 'no tempo for a later one inside the first eight', later: 2.5, tempo: null },
    { label: 'no tempo when the grid already meets the one', later: 41, tempo: null },
  ])('finds $label', ({ later, tempo }) => {
    const found = tempoThroughOf({ firstBeatSeconds: 1, tempoBpm: 120 }, later);

    expect(found === null ? null : Math.round(found * 10) / 10).toBe(tempo);
  });
});

describe('tempoScaledOf', () => {
  it.each<{ label: string; tempoBpm: number; factor: number; tempo: number | null }>([
    { label: 'halves the tempo', tempoBpm: 158, factor: 0.5, tempo: 79 },
    { label: 'doubles the tempo', tempoBpm: 79, factor: 2, tempo: 158 },
    { label: 'refuses a tempo slower than the club plays', tempoBpm: 70, factor: 0.5, tempo: null },
    { label: 'refuses a tempo faster than the club plays', tempoBpm: 160, factor: 2, tempo: null },
  ])('$label', ({ tempoBpm, factor, tempo }) => {
    expect(tempoScaledOf({ firstBeatSeconds: 1, tempoBpm }, factor)).toBe(tempo);
  });
});
