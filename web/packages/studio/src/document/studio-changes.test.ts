import { produce } from 'immer';
import { describe, expect, it } from 'vitest';
import type { Keyframe } from '../models/studio-schemas';
import type { StudioChange } from './studio-changes';
import { applyChange, mergeKeyOf } from './studio-changes';
import type { DocumentPart, DocumentSong, DocumentStep, StudioDocument } from './studio-document';

const document = (patch: Partial<StudioDocument>): StudioDocument => ({
  songOrder: [],
  songs: {},
  steps: {},
  parts: {},
  spotOrder: [],
  spots: {},
  tracks: {},
  videos: {},
  ...patch,
});

const threeSteps = document({
  steps: {
    1: {
      startSeconds: 0,
      endSeconds: 8,
      name: 'Auftakt',
      startNeedsCheck: false,
      endNeedsCheck: false,
    },
    2: { startSeconds: 8, endSeconds: 16, name: '', startNeedsCheck: false, endNeedsCheck: false },
    3: { startSeconds: 16, endSeconds: 40, name: '', startNeedsCheck: false, endNeedsCheck: false },
  },
});

const gapped = document({
  steps: {
    1: { startSeconds: 2, endSeconds: 8, name: '', startNeedsCheck: false, endNeedsCheck: false },
    3: { startSeconds: 16, endSeconds: 30, name: '', startNeedsCheck: false, endNeedsCheck: false },
  },
});

const changed = (base: StudioDocument, change: StudioChange): StudioDocument =>
  produce(base, (draft) => {
    applyChange(draft, change);
  });

const spansOf = (result: StudioDocument): Record<string, [number | null, number | null]> =>
  Object.fromEntries(
    Object.entries(result.steps).map(([id, step]) => [id, [step.startSeconds, step.endSeconds]]),
  );

const step = (startSeconds: number, endSeconds: number, name: string): DocumentStep => ({
  startSeconds,
  endSeconds,
  name,
  startNeedsCheck: false,
  endNeedsCheck: false,
});
const keyAt = (sourceMediaItemId: number, seconds: number, rightMetres: number): Keyframe => ({
  sourceMediaItemId,
  seconds,
  position: { rightMetres, backMetres: 2 },
  bend: null,
  easing: 'linear',
  facingDegrees: null,
});
const songOf = (mediaItemId: number, startSeconds: number, endSeconds: number): DocumentSong => ({
  mediaItemId,
  startSeconds,
  endSeconds,
  firstBeatSeconds: null,
  tempoBpm: null,
});
const keysOf = (result: StudioDocument, spotId: number): number[][] =>
  (result.tracks[spotId] ?? []).map((key) => [
    key.sourceMediaItemId,
    key.seconds,
    key.position.rightMetres,
  ]);
const easedKeysOf = (result: StudioDocument, spotId: number): (number | string)[][] =>
  (result.tracks[spotId] ?? []).map((key) => [
    key.sourceMediaItemId,
    key.seconds,
    key.position.rightMetres,
    key.easing,
  ]);

describe('stepMove', () => {
  it.each<{ name: string; base: StudioDocument; stepId: number; at: number; spans: object }>([
    {
      name: 'takes the touching step before along',
      base: threeSteps,
      stepId: 2,
      at: 10,
      spans: { 1: [0, 10], 2: [10, 16], 3: [16, 40] },
    },
    {
      name: 'stays before its own end',
      base: threeSteps,
      stepId: 2,
      at: 16.5,
      spans: { 1: [0, 8], 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'stays after the start of the touching step before',
      base: threeSteps,
      stepId: 2,
      at: 0.005,
      spans: { 1: [0, 8], 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'moves the first step away from the music start',
      base: threeSteps,
      stepId: 1,
      at: 2,
      spans: { 1: [2, 8], 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'leaves the step before a gap alone',
      base: gapped,
      stepId: 3,
      at: 12,
      spans: { 1: [2, 8], 3: [12, 30] },
    },
    {
      name: 'does not overlap the step before a gap',
      base: gapped,
      stepId: 3,
      at: 7,
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'closes a gap up to the step before',
      base: gapped,
      stepId: 3,
      at: 8,
      spans: { 1: [2, 8], 3: [8, 30] },
    },
  ])('$name', ({ base, stepId, at, spans }) => {
    expect(spansOf(changed(base, { kind: 'stepMove', stepId, atSeconds: at }))).toEqual(spans);
  });
});

describe('steps made at the line', () => {
  it.each<{ name: string; base: StudioDocument; change: StudioChange; spans: object }>([
    {
      name: 'adds touching steps into music without a step',
      base: gapped,
      change: {
        kind: 'stepsAdd',
        steps: [
          { stepId: -1, startSeconds: 8, endSeconds: 12 },
          { stepId: -2, startSeconds: 12, endSeconds: 16 },
        ],
      },
      spans: { 1: [2, 8], 3: [16, 30], '-1': [8, 12], '-2': [12, 16] },
    },
    {
      name: 'refuses every new step when one overlaps a step',
      base: gapped,
      change: {
        kind: 'stepsAdd',
        steps: [
          { stepId: -1, startSeconds: 8, endSeconds: 12 },
          { stepId: -2, startSeconds: 12, endSeconds: 17 },
        ],
      },
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'refuses new steps that overlap each other',
      base: gapped,
      change: {
        kind: 'stepsAdd',
        steps: [
          { stepId: -1, startSeconds: 8, endSeconds: 13 },
          { stepId: -2, startSeconds: 12, endSeconds: 16 },
        ],
      },
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'moves an end into music without a step',
      base: gapped,
      change: { kind: 'stepEnd', stepId: 1, atSeconds: 12 },
      spans: { 1: [2, 12], 3: [16, 30] },
    },
    {
      name: 'stops an end at the next step',
      base: gapped,
      change: { kind: 'stepEnd', stepId: 1, atSeconds: 17 },
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'moves the touching next start along with an end',
      base: threeSteps,
      change: { kind: 'stepEnd', stepId: 1, atSeconds: 6 },
      spans: { 1: [0, 6], 2: [6, 16], 3: [16, 40] },
    },
    {
      name: 'keeps an end behind its own start',
      base: threeSteps,
      change: { kind: 'stepEnd', stepId: 2, atSeconds: 8 },
      spans: { 1: [0, 8], 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'splits the step at the line',
      base: threeSteps,
      change: { kind: 'stepSplit', stepId: 2, newStepId: -1, atSeconds: 12 },
      spans: { 1: [0, 8], 2: [8, 12], 3: [16, 40], '-1': [12, 16] },
    },
    {
      name: 'splits only the named step',
      base: threeSteps,
      change: { kind: 'stepSplit', stepId: 1, newStepId: -1, atSeconds: 12 },
      spans: { 1: [0, 8], 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'merges a step with the next one',
      base: threeSteps,
      change: { kind: 'stepMerge', stepId: 1 },
      spans: { 1: [0, 16], 3: [16, 40] },
    },
    {
      name: 'merges across music without a step',
      base: gapped,
      change: { kind: 'stepMerge', stepId: 1 },
      spans: { 1: [2, 30] },
    },
    {
      name: 'keeps the last step when there is nothing to merge with',
      base: gapped,
      change: { kind: 'stepMerge', stepId: 3 },
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'deletes a step and leaves its music without a step',
      base: threeSteps,
      change: { kind: 'stepDelete', stepId: 2 },
      spans: { 1: [0, 8], 3: [16, 40] },
    },
  ])('$name', ({ base, change, spans }) => {
    expect(spansOf(changed(base, change))).toEqual(spans);
  });

  it.each<{ name: string; first: string; second: string; merged: string }>([
    {
      name: 'keeps the name of the first step',
      first: 'Auftakt',
      second: 'Gruß',
      merged: 'Auftakt',
    },
    {
      name: 'takes the next name when the first has none',
      first: ' ',
      second: 'Gruß',
      merged: 'Gruß',
    },
  ])('$name', ({ first, second, merged }) => {
    const base = produce(threeSteps, (draft) => {
      draft.steps[1] = { ...threeSteps.steps[1], name: first } as StudioDocument['steps'][number];
      draft.steps[2] = { ...threeSteps.steps[2], name: second } as StudioDocument['steps'][number];
    });

    expect(changed(base, { kind: 'stepMerge', stepId: 1 }).steps[1]?.name).toBe(merged);
  });
});

const part = (
  name: string,
  firstStepId: number | null,
  lastStepId: number | null,
): DocumentPart => ({
  name,
  firstStepId,
  lastStepId,
});

const rangesOf = (result: StudioDocument): Record<string, [number | null, number | null]> =>
  Object.fromEntries(
    Object.entries(result.parts).map(([id, shown]) => [id, [shown.firstStepId, shown.lastStepId]]),
  );

describe('borders to check', () => {
  const unchecked = document({
    steps: {
      1: { startSeconds: 0, endSeconds: 8, name: '', startNeedsCheck: true, endNeedsCheck: true },
      2: { startSeconds: 8, endSeconds: 16, name: '', startNeedsCheck: true, endNeedsCheck: true },
    },
  });

  const checksOf = (result: StudioDocument): Record<string, [boolean, boolean]> =>
    Object.fromEntries(
      Object.entries(result.steps).map(([id, step]) => [
        id,
        [step.startNeedsCheck, step.endNeedsCheck],
      ]),
    );

  it.each<{ name: string; change: StudioChange; checks: Record<string, [boolean, boolean]> }>([
    {
      name: 'a moved border clears the flags of both touching steps',
      change: { kind: 'stepMove', stepId: 2, atSeconds: 9 },
      checks: { 1: [true, false], 2: [false, true] },
    },
    {
      name: 'a moved first start clears only its own flag',
      change: { kind: 'stepMove', stepId: 1, atSeconds: 1 },
      checks: { 1: [false, true], 2: [true, true] },
    },
    {
      name: 'a refused move keeps the flags',
      change: { kind: 'stepMove', stepId: 2, atSeconds: 20 },
      checks: { 1: [true, true], 2: [true, true] },
    },
    {
      name: 'a move onto the same spot keeps the flags',
      change: { kind: 'stepMove', stepId: 2, atSeconds: 8 },
      checks: { 1: [true, true], 2: [true, true] },
    },
    {
      name: 'a split keeps the old end to check on the new step',
      change: { kind: 'stepSplit', stepId: 1, newStepId: -1, atSeconds: 4 },
      checks: { 1: [true, false], 2: [true, true], '-1': [false, true] },
    },
    {
      name: 'a moved end clears the flags of both touching steps',
      change: { kind: 'stepEnd', stepId: 1, atSeconds: 6 },
      checks: { 1: [true, false], 2: [false, true] },
    },
    {
      name: 'a checked start clears the touching end too',
      change: { kind: 'stepCheck', stepId: 2, border: 'start' },
      checks: { 1: [true, false], 2: [false, true] },
    },
    {
      name: 'a checked last end clears only its own flag',
      change: { kind: 'stepCheck', stepId: 2, border: 'end' },
      checks: { 1: [true, true], 2: [true, false] },
    },
    {
      name: 'a merged step ends checked, since its end moved',
      change: { kind: 'stepMerge', stepId: 1 },
      checks: { 1: [true, false] },
    },
  ])('$name', ({ change, checks }) => {
    expect(checksOf(changed(unchecked, change))).toEqual(checks);
  });
});

describe('stepSplit in a part', () => {
  it('keeps the new step in the part when it splits its last step', () => {
    const base = { ...threeSteps, parts: { 10: part('A', 1, 2) } };

    const result = changed(base, { kind: 'stepSplit', stepId: 2, newStepId: -1, atSeconds: 12 });

    expect(rangesOf(result)).toEqual({ 10: [1, -1] });
  });
});

describe('stepDelete in a part', () => {
  it.each([
    { name: 'hands the part start to the next step', removed: 1, parts: { 10: [2, 3] } },
    { name: 'hands the part end to the previous step', removed: 3, parts: { 10: [1, 2] } },
  ])('$name', ({ removed, parts }) => {
    const base = { ...threeSteps, parts: { 10: part('A', 1, 3) } };

    expect(rangesOf(changed(base, { kind: 'stepDelete', stepId: removed }))).toEqual(parts);
  });

  it('drops a part whose only step goes', () => {
    const base = { ...threeSteps, parts: { 10: part('A', 2, 2), 11: part('B', 3, 3) } };

    expect(Object.keys(changed(base, { kind: 'stepDelete', stepId: 2 }).parts)).toEqual(['11']);
  });
});

describe('partSettings', () => {
  const withPart = { ...threeSteps, parts: { 10: part('A', 2, 2) } };

  it.each([
    { firstStepId: 1, lastStepId: 2, range: [1, 2] },
    { firstStepId: 2, lastStepId: 3, range: [2, 2] },
  ])(
    'moves the range to $firstStepId–$lastStepId only without overlap',
    ({ firstStepId, lastStepId, range }) => {
      const base = { ...withPart, parts: { ...withPart.parts, 11: part('B', 3, 3) } };

      const result = changed(base, {
        kind: 'partSettings',
        partId: 10,
        name: 'Neu',
        firstStepId,
        lastStepId,
      });

      expect(result.parts[10]).toEqual({
        name: 'Neu',
        firstStepId: range[0],
        lastStepId: range[1],
      });
    },
  );
});

describe('stepSwap', () => {
  it('swaps the names, where each step starts and the walk into it', () => {
    const base = document({
      songOrder: [1],
      songs: { 1: songOf(1, 10, 70) },
      steps: { 1: step(0, 8, 'A'), 2: step(8, 16, 'B'), 3: step(16, 24, 'C') },
      spotOrder: [5, 6],
      tracks: {
        5: [
          keyAt(1, 10, 0),
          keyAt(1, 14, 0),
          { ...keyAt(1, 18, 2), easing: 'easeInOut' },
          { ...keyAt(1, 26, 6), easing: 'jump' },
        ],
        6: [keyAt(1, 10, 3)],
      },
    });

    const result = changed(base, { kind: 'stepSwap', stepId: 2, otherStepId: 3 });

    expect([result.steps[2]?.name, result.steps[3]?.name]).toEqual(['C', 'B']);
    expect(spansOf(result)).toEqual(spansOf(base));
    expect(easedKeysOf(result, 5)).toEqual([
      [1, 10, 0, 'linear'],
      [1, 18, 6, 'jump'],
      [1, 22, 6, 'linear'],
      [1, 26, 2, 'easeInOut'],
    ]);
    expect(result.tracks[6]).toEqual(base.tracks[6]);
  });

  it('keeps a step start on a song border on the song it starts in', () => {
    const base = document({
      songOrder: [1, 2],
      songs: { 1: songOf(1, 0, 10), 2: songOf(2, 5, 25) },
      steps: { 1: step(0, 10, ''), 2: step(10, 30, '') },
      spotOrder: [5],
      tracks: { 5: [keyAt(1, 0, 0), { ...keyAt(2, 5, 4), easing: 'jump' }] },
    });

    const result = changed(base, { kind: 'stepSwap', stepId: 2, otherStepId: 1 });

    expect(keysOf(result, 5)).toEqual([
      [1, 0, 4],
      [2, 5, 0],
    ]);
  });

  it.each([
    { name: 'a step with itself', otherStepId: 1 },
    { name: 'a step that is not there', otherStepId: 9 },
    { name: 'a step beyond the music', otherStepId: 4 },
  ])('leaves the dance as it is for $name', ({ otherStepId }) => {
    const base = document({
      songOrder: [1],
      songs: { 1: songOf(1, 0, 40) },
      steps: { 1: step(0, 8, 'A'), 4: step(36, 48, 'D') },
      spotOrder: [5],
      tracks: { 5: [keyAt(1, 4, 4), keyAt(1, 38, 38)] },
    });

    expect(changed(base, { kind: 'stepSwap', stepId: 1, otherStepId })).toEqual(base);
  });
});

describe('step borders carry the dance', () => {
  const walkIntoThird: Keyframe[] = [
    keyAt(1, 10, 0),
    keyAt(1, 26, 0),
    { ...keyAt(1, 34, 4), easing: 'easeInOut' },
  ];
  const threeStepDance = document({
    songOrder: [1],
    songs: { 1: songOf(1, 10, 70) },
    steps: { 1: step(0, 8, ''), 2: step(8, 24, ''), 3: step(24, 32, '') },
    spotOrder: [5],
    tracks: { 5: walkIntoThird },
  });

  it("moves a step start with the walk into it, in the song's own seconds", () => {
    const result = changed(threeStepDance, { kind: 'stepMove', stepId: 3, atSeconds: 20 });

    expect(easedKeysOf(result, 5)).toEqual([
      [1, 10, 0, 'linear'],
      [1, 22, 0, 'linear'],
      [1, 30, 4, 'easeInOut'],
    ]);
  });

  it('moves the dance end with the walk into it, counted in the song it lands in', () => {
    const base = document({
      songOrder: [1, 2],
      songs: {
        1: { ...songOf(1, 0, 20), firstBeatSeconds: 0, tempoBpm: 60 },
        2: { ...songOf(2, 0, 20), firstBeatSeconds: 0, tempoBpm: 120 },
      },
      steps: { 1: step(0, 8, ''), 2: step(8, 16, '') },
      spotOrder: [5],
      tracks: {
        5: [keyAt(1, 0, 0), keyAt(1, 12, 0), { ...keyAt(1, 16, 4), easing: 'easeInOut' }],
      },
    });

    const result = changed(base, { kind: 'stepEnd', stepId: 2, atSeconds: 26 });

    expect(keysOf(result, 5)).toEqual([
      [1, 0, 0],
      [2, 4, 0],
      [2, 6, 4],
    ]);
  });

  it('moves a switch to the next step start when two steps are merged', () => {
    const base = document({
      songOrder: [1],
      songs: { 1: songOf(1, 10, 70) },
      steps: { 1: step(0, 8, ''), 2: step(8, 16, ''), 3: step(16, 24, '') },
      spotOrder: [5],
      tracks: { 5: [keyAt(1, 10, 0), { ...keyAt(1, 26, 4), easing: 'jump' }] },
    });

    const result = changed(base, { kind: 'stepMerge', stepId: 2 });

    expect(easedKeysOf(result, 5)).toEqual([
      [1, 10, 0, 'linear'],
      [1, 34, 4, 'jump'],
    ]);
  });

  it('leaves the dance alone when a split falls after the walks', () => {
    const result = changed(threeStepDance, {
      kind: 'stepSplit',
      stepId: 2,
      newStepId: -1,
      atSeconds: 12,
    });

    expect(result.tracks).toEqual(threeStepDance.tracks);
  });
});

describe('parts at the line', () => {
  const fiveSteps = document({
    steps: Object.fromEntries(
      [1, 2, 3, 4, 5].map((stepId) => [
        stepId,
        {
          startSeconds: (stepId - 1) * 8,
          endSeconds: stepId * 8,
          name: '',
          startNeedsCheck: false,
          endNeedsCheck: false,
        },
      ]),
    ),
  });

  it.each<{ name: string; parts: Record<number, DocumentPart>; stepId: number; ranges: object }>([
    { name: 'runs to the last step without parts', parts: {}, stepId: 3, ranges: { '-1': [3, 5] } },
    {
      name: 'splits the part it starts in',
      parts: { 10: part('A', 1, 5) },
      stepId: 3,
      ranges: { 10: [1, 2], '-1': [3, 5] },
    },
    {
      name: 'stops before the next part',
      parts: { 10: part('A', 1, 2), 11: part('C', 4, 5) },
      stepId: 3,
      ranges: { 10: [1, 2], 11: [4, 5], '-1': [3, 3] },
    },
    {
      name: 'fills the steps before the first part',
      parts: { 10: part('A', 3, 4) },
      stepId: 1,
      ranges: { 10: [3, 4], '-1': [1, 2] },
    },
    {
      name: 'refuses the first step of a part',
      parts: { 10: part('A', 3, 5) },
      stepId: 3,
      ranges: { 10: [3, 5] },
    },
  ])('partStart $name', ({ parts, stepId, ranges }) => {
    const result = changed(
      { ...fiveSteps, parts },
      { kind: 'partStart', partId: -1, stepId, name: 'B' },
    );

    expect(rangesOf(result)).toEqual(ranges);
  });

  it('refuses a part without a name', () => {
    const result = changed(fiveSteps, { kind: 'partStart', partId: -1, stepId: 2, name: '  ' });

    expect(result.parts).toEqual({});
  });

  it.each<{ name: string; parts: Record<number, DocumentPart>; stepId: number; ranges: object }>([
    {
      name: 'shortens the part it ends in',
      parts: { 10: part('A', 1, 5) },
      stepId: 3,
      ranges: { 10: [1, 3] },
    },
    {
      name: 'stretches the part before over steps without a part',
      parts: { 10: part('A', 1, 2) },
      stepId: 4,
      ranges: { 10: [1, 4] },
    },
    {
      name: 'stretches the nearest part before',
      parts: { 10: part('A', 1, 1), 11: part('B', 2, 2), 12: part('C', 5, 5) },
      stepId: 3,
      ranges: { 10: [1, 1], 11: [2, 3], 12: [5, 5] },
    },
    {
      name: 'leaves steps before every part alone',
      parts: { 10: part('A', 3, 4) },
      stepId: 2,
      ranges: { 10: [3, 4] },
    },
  ])('partEnd $name', ({ parts, stepId, ranges }) => {
    expect(rangesOf(changed({ ...fiveSteps, parts }, { kind: 'partEnd', stepId }))).toEqual(ranges);
  });
});

describe('songOrder', () => {
  it('keeps every known song and drops unknown ones', () => {
    const base = document({ songOrder: [1, 2, 3] });

    const result = changed(base, { kind: 'songOrder', songIds: [3, 9, 1] });

    expect(result.songOrder).toEqual([3, 1, 2]);
  });
});

describe('mergeKeyOf', () => {
  it.each<{ change: StudioChange; merges: boolean }>([
    { change: { kind: 'stepMove', stepId: 1, atSeconds: 2 }, merges: true },
    { change: { kind: 'stepDelete', stepId: 1 }, merges: false },
    { change: { kind: 'stepEnd', stepId: 1, atSeconds: 4 }, merges: true },
    { change: { kind: 'stepCheck', stepId: 1, border: 'end' }, merges: false },
  ])('$change.kind merges: $merges', ({ change, merges }) => {
    expect(mergeKeyOf(change) !== null).toBe(merges);
  });

  it('merges tracks of the same spots regardless of their order', () => {
    expect(mergeKeyOf({ kind: 'tracks', tracks: { 2: [], 1: [] } })).toBe(
      mergeKeyOf({ kind: 'tracks', tracks: { 1: [], 2: [] } }),
    );
  });
});
