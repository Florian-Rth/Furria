import { produce } from 'immer';
import { describe, expect, it } from 'vitest';
import type { Keyframe } from '../models/studio-schemas';
import type { StudioChange } from './studio-changes';
import { applyChange, mergeKeyOf } from './studio-changes';
import type { DocumentPart, DocumentSong, DocumentStep, StudioDocument } from './studio-document';

const lena = { personId: 7, firstName: 'Lena', lastName: 'Berg', portrait: null };

const keyframe = { sourceMediaItemId: 1, seconds: 4, position: { rightMetres: 1, backMetres: 2 } };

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

describe('stepMark', () => {
  it.each<{ name: string; base: StudioDocument; at: number; spans: Record<string, number[]> }>([
    {
      name: 'opens an empty timeline',
      base: document({}),
      at: 5,
      spans: { '-2': [0, 5], '-1': [5, 40] },
    },
    {
      name: 'covers all music from its start',
      base: document({}),
      at: 0,
      spans: { '-1': [0, 40] },
    },
    {
      name: 'splits a step',
      base: threeSteps,
      at: 12,
      spans: { 1: [0, 8], 2: [8, 12], 3: [16, 40], '-1': [12, 16] },
    },
    {
      name: 'refuses a border',
      base: threeSteps,
      at: 8.005,
      spans: { 1: [0, 8], 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'fills a gap up to the next step',
      base: gapped,
      at: 10,
      spans: { 1: [2, 8], 3: [16, 30], '-1': [10, 16] },
    },
    {
      name: 'fills the music after the last step',
      base: gapped,
      at: 32,
      spans: { 1: [2, 8], 3: [16, 30], '-1': [32, 40] },
    },
    {
      name: 'refuses a step shorter than the border tolerance at the music end',
      base: gapped,
      at: 39.995,
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'refuses a mark right before the end of a step with a gap after it',
      base: gapped,
      at: 29.995,
      spans: { 1: [2, 8], 3: [16, 30] },
    },
    {
      name: 'fills the music before the first step',
      base: gapped,
      at: 0.5,
      spans: { 1: [2, 8], 3: [16, 30], '-1': [0.5, 2] },
    },
  ])('$name', ({ base, at, spans }) => {
    const result = changed(base, {
      kind: 'stepMark',
      stepId: -1,
      openingStepId: -2,
      atSeconds: at,
      lengthSeconds: 40,
    });

    expect(spansOf(result)).toEqual(spans);
  });
});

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

describe('stepRemove spans', () => {
  it.each<{ name: string; base: StudioDocument; removed: number; spans: object }>([
    {
      name: 'lets the touching step before take over',
      base: threeSteps,
      removed: 2,
      spans: { 1: [0, 16], 3: [16, 40] },
    },
    {
      name: 'leaves music without a step where the first step was',
      base: threeSteps,
      removed: 1,
      spans: { 2: [8, 16], 3: [16, 40] },
    },
    {
      name: 'leaves a gap where no step touches',
      base: gapped,
      removed: 3,
      spans: { 1: [2, 8] },
    },
  ])('$name', ({ base, removed, spans }) => {
    expect(spansOf(changed(base, { kind: 'stepRemove', stepId: removed }))).toEqual(spans);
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
      change: { kind: 'stepMark', stepId: -1, openingStepId: -2, atSeconds: 4, lengthSeconds: 16 },
      checks: { 1: [true, false], 2: [true, true], '-1': [false, true] },
    },
    {
      name: 'a removed step leaves the grown end checked',
      change: { kind: 'stepRemove', stepId: 2 },
      checks: { 1: [true, false] },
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

describe('stepMark in a part', () => {
  it('keeps the new step in the part when it splits its last step', () => {
    const base = { ...threeSteps, parts: { 10: part('A', 1, 2) } };

    const result = changed(base, {
      kind: 'stepMark',
      stepId: -1,
      openingStepId: -2,
      atSeconds: 12,
      lengthSeconds: 40,
    });

    expect(rangesOf(result)).toEqual({ 10: [1, -1] });
  });
});

describe('stepRemove', () => {
  it.each([
    { name: 'hands the part start to the next step', removed: 1, parts: { 10: [2, 3] } },
    { name: 'hands the part end to the previous step', removed: 3, parts: { 10: [1, 2] } },
  ])('$name', ({ removed, parts }) => {
    const base = { ...threeSteps, parts: { 10: part('A', 1, 3) } };

    expect(rangesOf(changed(base, { kind: 'stepRemove', stepId: removed }))).toEqual(parts);
  });

  it('drops a part whose only step goes', () => {
    const base = { ...threeSteps, parts: { 10: part('A', 2, 2), 11: part('B', 3, 3) } };

    expect(Object.keys(changed(base, { kind: 'stepRemove', stepId: 2 }).parts)).toEqual(['11']);
  });
});

describe('partAdd and partSettings', () => {
  const withPart = { ...threeSteps, parts: { 10: part('A', 2, 2) } };

  it.each([
    { firstStepId: 3, lastStepId: 3, added: true },
    { firstStepId: 1, lastStepId: 2, added: false },
    { firstStepId: 3, lastStepId: 1, added: false },
  ])('opens a part on $firstStepId–$lastStepId: $added', ({ firstStepId, lastStepId, added }) => {
    const result = changed(withPart, {
      kind: 'partAdd',
      partId: -1,
      firstStepId,
      lastStepId,
      name: 'B',
    });

    expect(result.parts[-1] !== undefined).toBe(added);
  });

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

  it('swaps the names and carries each way into the other step, scaled to its length', () => {
    const base = document({
      songOrder: [1],
      songs: { 1: songOf(1, 10, 70) },
      steps: { 1: step(0, 8, 'A'), 2: step(8, 16, ''), 3: step(20, 36, 'C') },
      spotOrder: [5, 6],
      tracks: {
        5: [
          keyAt(1, 10, 0),
          keyAt(1, 14, 4),
          keyAt(1, 18, 8),
          keyAt(1, 26, 16),
          keyAt(1, 28, 18),
          keyAt(1, 46, 36),
        ],
        6: [keyAt(1, 26, 16)],
      },
    });

    const result = changed(base, { kind: 'stepSwap', stepId: 1, otherStepId: 3 });

    expect([result.steps[1]?.name, result.steps[3]?.name]).toEqual(['C', 'A']);
    expect(spansOf(result)).toEqual(spansOf(base));
    expect(keysOf(result, 5)).toEqual([
      [1, 10, 0],
      [1, 18, 36],
      [1, 26, 16],
      [1, 28, 18],
      [1, 38, 4],
      [1, 46, 8],
    ]);
    expect(keysOf(result, 6)).toEqual([[1, 26, 16]]);
  });

  it('keeps the shared border of neighbouring steps apart', () => {
    const base = document({
      songOrder: [1],
      songs: { 1: songOf(1, 0, 40) },
      steps: { 1: step(0, 8, ''), 2: step(8, 24, '') },
      spotOrder: [5],
      tracks: { 5: [keyAt(1, 0, 0), keyAt(1, 8, 8), keyAt(1, 16, 16), keyAt(1, 24, 24)] },
    });

    const result = changed(base, { kind: 'stepSwap', stepId: 1, otherStepId: 2 });

    expect(keysOf(result, 5)).toEqual([
      [1, 0, 0],
      [1, 4, 16],
      [1, 8, 24],
      [1, 24, 8],
    ]);
  });

  it('keeps an end that lands on a song border on the song it ends', () => {
    const base = document({
      songOrder: [1, 2],
      songs: { 1: songOf(1, 0, 10), 2: songOf(2, 5, 25) },
      steps: { 1: step(0, 10, ''), 2: step(10, 30, '') },
      spotOrder: [5],
      tracks: { 5: [keyAt(1, 10, 10), keyAt(2, 25, 30)] },
    });

    const result = changed(base, { kind: 'stepSwap', stepId: 2, otherStepId: 1 });

    expect(keysOf(result, 5)).toEqual([
      [1, 10, 30],
      [2, 25, 10],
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

describe('spots', () => {
  const twoSpots = document({
    spotOrder: [1, 2],
    spots: { 1: { person: lena }, 2: { person: null } },
    tracks: { 1: [{ ...keyframe, bend: null, easing: 'linear', facingDegrees: null }] },
  });

  it('moves a person off the spot they held', () => {
    const result = changed(twoSpots, { kind: 'spotAssign', spotId: 2, person: lena });

    expect([result.spots[1]?.person?.personId, result.spots[2]?.person?.personId]).toEqual([
      undefined,
      7,
    ]);
  });

  it('removes the spot with its track and its place in the order', () => {
    const result = changed(twoSpots, { kind: 'spotRemove', spotId: 1 });

    expect([result.spotOrder, Object.keys(result.tracks)]).toEqual([[2], []]);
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
    { change: { kind: 'stepRemove', stepId: 1 }, merges: false },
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
