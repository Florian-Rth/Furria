import { produce } from 'immer';
import { describe, expect, it } from 'vitest';
import { savePlanOf } from './save-plan';
import type { StudioChange } from './studio-changes';
import { applyChange } from './studio-changes';
import type { StudioDocument } from './studio-document';

const lena = { personId: 7, firstName: 'Lena', lastName: 'Berg', portrait: null };
const tom = { personId: 8, firstName: 'Tom', lastName: 'Kern', portrait: null };

const keyframe = {
  sourceMediaItemId: 1,
  seconds: 4,
  position: { rightMetres: 1, backMetres: 2 },
  bend: null,
  easing: 'linear' as const,
  facingDegrees: null,
};

const saved: StudioDocument = {
  songOrder: [1, 2],
  songs: {
    1: { mediaItemId: 1, startSeconds: 0, endSeconds: 20, firstBeatSeconds: 0.5, tempoBpm: 120 },
    2: { mediaItemId: 2, startSeconds: 0, endSeconds: 20, firstBeatSeconds: null, tempoBpm: null },
  },
  steps: {
    1: { startSeconds: 0, endSeconds: 8, name: '', startNeedsCheck: false, endNeedsCheck: false },
    2: { startSeconds: 8, endSeconds: 16, name: '', startNeedsCheck: false, endNeedsCheck: false },
    3: { startSeconds: 16, endSeconds: 24, name: '', startNeedsCheck: false, endNeedsCheck: false },
    4: { startSeconds: 24, endSeconds: 40, name: '', startNeedsCheck: false, endNeedsCheck: false },
  },
  parts: { 10: { name: 'A', firstStepId: 1, lastStepId: 1 } },
  spotOrder: [31, 32],
  spots: { 31: { person: lena }, 32: { person: tom } },
  tracks: { 31: [keyframe] },
  videos: { 5: { name: null, startSeconds: null, needsCheck: false } },
};

const empty: StudioDocument = { ...saved, steps: {}, parts: {} };

const halves: StudioDocument = {
  ...empty,
  songs: {
    1: { mediaItemId: 3, startSeconds: 0, endSeconds: 10, firstBeatSeconds: null, tempoBpm: null },
    2: { mediaItemId: 3, startSeconds: 10, endSeconds: 20, firstBeatSeconds: null, tempoBpm: null },
  },
};

const cutOf = (songId: number, startSeconds: number, endSeconds: number): StudioChange => ({
  kind: 'songSettings',
  songId,
  startSeconds,
  endSeconds,
  firstBeatSeconds: null,
  tempoBpm: null,
});

const planned = (from: StudioDocument, ...changes: StudioChange[]): string[] =>
  savePlanOf(
    from,
    produce(from, (draft) => {
      for (const change of changes) {
        applyChange(draft, change);
      }
    }),
  ).map((write) => {
    switch (write.kind) {
      case 'stepStart':
      case 'stepEnd':
        return `${write.kind} ${write.stepId}→${write.atSeconds}`;
      case 'stepAdd':
        return `stepAdd ${write.stepId} ${write.startSeconds}–${write.endSeconds}`;
      case 'spotAssign':
        return `spotAssign ${write.spotId}=${write.personId}`;
      case 'tracks':
        return `tracks ${write.tracks.map((track) => track.spotId).join(',')}`;
      case 'songSettings':
        return `songSettings ${write.songId}`;
      default:
        return write.kind;
    }
  });

const flagged: StudioDocument = {
  ...saved,
  steps: {
    1: { startSeconds: 0, endSeconds: 8, name: '', startNeedsCheck: false, endNeedsCheck: true },
    2: { startSeconds: 8, endSeconds: 16, name: '', startNeedsCheck: true, endNeedsCheck: true },
  },
};

describe('borders checked without moving', () => {
  it.each<{ name: string; changes: StudioChange[]; writes: string[] }>([
    {
      name: 'sends both sides of a checked shared border where they are',
      changes: [{ kind: 'stepCheck', stepId: 2, border: 'start' }],
      writes: ['stepEnd 1→8', 'stepStart 2→8'],
    },
    {
      name: 'sends a checked start once its end moved',
      changes: [
        { kind: 'stepCheck', stepId: 2, border: 'start' },
        { kind: 'stepEnd', stepId: 2, atSeconds: 12 },
      ],
      writes: ['stepEnd 2→12', 'stepEnd 1→8', 'stepStart 2→8'],
    },
    {
      name: 'sends nothing for a moved border, the move clears it',
      changes: [{ kind: 'stepMove', stepId: 2, atSeconds: 6 }],
      writes: ['stepEnd 1→6', 'stepStart 2→6'],
    },
  ])('$name', ({ changes, writes }) => {
    expect(planned(flagged, ...changes)).toEqual(writes);
  });
});

describe('savePlanOf', () => {
  it('sends music first, removals before step spans and the choreography last', () => {
    expect(
      planned(
        saved,
        { kind: 'tracks', tracks: { 32: [keyframe] } },
        { kind: 'stepSplit', stepId: 3, newStepId: -1, atSeconds: 20 },
        { kind: 'stepMove', stepId: 3, atSeconds: 14 },
        { kind: 'stepDelete', stepId: 2 },
        { kind: 'stepEnd', stepId: 1, atSeconds: 14 },
        { kind: 'songOrder', songIds: [2, 1] },
      ),
    ).toEqual([
      'songOrder',
      'stepRemove',
      'stepAdd -1 20–24',
      'stepEnd 1→14',
      'stepStart 3→14',
      'tracks 32',
    ]);
  });

  it.each<{ name: string; changes: StudioChange[]; writes: string[] }>([
    {
      name: 'shrinks before it grows when borders move later',
      changes: [
        { kind: 'stepMove', stepId: 3, atSeconds: 20 },
        { kind: 'stepMove', stepId: 4, atSeconds: 26 },
      ],
      writes: ['stepStart 3→20', 'stepStart 4→26', 'stepEnd 2→20', 'stepEnd 3→26'],
    },
    {
      name: 'shrinks before it grows when borders move earlier',
      changes: [
        { kind: 'stepMove', stepId: 3, atSeconds: 12 },
        { kind: 'stepMove', stepId: 2, atSeconds: 4 },
      ],
      writes: ['stepEnd 1→4', 'stepEnd 2→12', 'stepStart 2→4', 'stepStart 3→12'],
    },
    {
      name: 'splits one saved step twice, the later split first',
      changes: [
        { kind: 'stepSplit', stepId: 4, newStepId: -1, atSeconds: 30 },
        { kind: 'stepSplit', stepId: -1, newStepId: -3, atSeconds: 35 },
      ],
      writes: ['stepAdd -3 35–40', 'stepAdd -1 30–35'],
    },
    {
      name: 'removes the merged step before the first one grows over it',
      changes: [{ kind: 'stepMerge', stepId: 2 }],
      writes: ['stepRemove', 'stepEnd 2→24'],
    },
    {
      name: 'creates touching steps made at the line in time order',
      changes: [
        { kind: 'stepDelete', stepId: 3 },
        {
          kind: 'stepsAdd',
          steps: [
            { stepId: -2, startSeconds: 20, endSeconds: 24 },
            { stepId: -1, startSeconds: 16, endSeconds: 20 },
          ],
        },
      ],
      writes: ['stepRemove', 'stepAdd -1 16–20', 'stepAdd -2 20–24'],
    },
    {
      name: 'creates a step in music left without one',
      changes: [
        { kind: 'stepDelete', stepId: 1 },
        { kind: 'stepsAdd', steps: [{ stepId: -1, startSeconds: 2, endSeconds: 8 }] },
      ],
      writes: ['partRemove', 'stepRemove', 'stepAdd -1 2–8'],
    },
  ])('$name', ({ changes, writes }) => {
    expect(planned(saved, ...changes)).toEqual(writes);
  });

  it.each<{ name: string; changes: StudioChange[]; writes: string[] }>([
    {
      name: 'lets the later half of a file yield before the earlier one grows into it',
      changes: [cutOf(2, 12, 20), cutOf(1, 0, 11.5)],
      writes: ['songSettings 2', 'songSettings 1'],
    },
    {
      name: 'lets the earlier half of a file yield before the later one grows into it',
      changes: [cutOf(1, 0, 8), cutOf(2, 8, 20)],
      writes: ['songSettings 1', 'songSettings 2'],
    },
  ])('$name', ({ changes, writes }) => {
    expect(planned(halves, ...changes)).toEqual(writes);
  });

  it('moves the leading edge first when a step leaves its old span', () => {
    const tiled: StudioDocument = {
      ...saved,
      steps: {
        1: {
          startSeconds: 0,
          endSeconds: 10,
          name: '',
          startNeedsCheck: false,
          endNeedsCheck: false,
        },
        2: {
          startSeconds: 10,
          endSeconds: 20,
          name: '',
          startNeedsCheck: false,
          endNeedsCheck: false,
        },
        3: {
          startSeconds: 20,
          endSeconds: 30,
          name: '',
          startNeedsCheck: false,
          endNeedsCheck: false,
        },
      },
      parts: {},
    };

    expect(
      planned(
        tiled,
        { kind: 'stepMove', stepId: 2, atSeconds: 5 },
        { kind: 'stepMove', stepId: 3, atSeconds: 8 },
      ),
    ).toEqual(['stepEnd 1→5', 'stepStart 2→5', 'stepEnd 2→8', 'stepStart 3→8']);
  });

  it('opens an empty timeline with one create per step', () => {
    expect(
      planned(empty, {
        kind: 'stepsAdd',
        steps: [
          { stepId: -1, startSeconds: 8, endSeconds: 16 },
          { stepId: -2, startSeconds: 0, endSeconds: 8 },
          { stepId: -3, startSeconds: 16, endSeconds: 40 },
        ],
      }),
    ).toEqual(['stepAdd -2 0–8', 'stepAdd -1 8–16', 'stepAdd -3 16–40']);
  });

  it('shrinks parts before others grow into the freed steps', () => {
    const withParts: StudioDocument = {
      ...saved,
      parts: {
        10: { name: 'A', firstStepId: 1, lastStepId: 1 },
        11: { name: 'B', firstStepId: 2, lastStepId: 3 },
      },
    };

    expect(
      savePlanOf(withParts, {
        ...withParts,
        parts: {
          10: { name: 'A', firstStepId: 1, lastStepId: 2 },
          11: { name: 'B', firstStepId: 3, lastStepId: 3 },
          12: { name: 'C', firstStepId: 4, lastStepId: 4 },
        },
      }).map((write) =>
        write.kind === 'partSettings' || write.kind === 'partAdd'
          ? `${write.kind} ${write.partId}`
          : null,
      ),
    ).toEqual(['partSettings 11', 'partAdd 12', 'partSettings 10']);
  });

  it('swaps two holders with one assignment each', () => {
    expect(
      planned(
        saved,
        { kind: 'spotAssign', spotId: 31, person: tom },
        { kind: 'spotAssign', spotId: 32, person: lena },
      ),
    ).toEqual(['spotAssign 31=8', 'spotAssign 32=7']);
  });

  it('sends nothing for edits undone before saving', () => {
    expect(
      planned(
        saved,
        { kind: 'stepSplit', stepId: 3, newStepId: -1, atSeconds: 20 },
        { kind: 'stepMerge', stepId: 3 },
        { kind: 'videoName', videoId: 5, name: 'Probe' },
        { kind: 'videoName', videoId: 5, name: null },
      ),
    ).toEqual([]);
  });

  it.each([
    ['a placed video checked where it is', true, 12, ['videoStart 5→12']],
    ['a placed video that needed no check', false, 12, []],
    ['a video moved while it needed a check', true, 14, ['videoStart 5→14']],
  ])('writes the start of %s', (_case, needsCheck, startSeconds, writes) => {
    const flagged: StudioDocument = {
      ...saved,
      videos: { 5: { name: null, startSeconds: 12, needsCheck } },
    };

    expect(
      savePlanOf(
        flagged,
        produce(flagged, (draft) => {
          applyChange(draft, { kind: 'videoStart', videoId: 5, startSeconds });
        }),
      ).map((write) => (write.kind === 'videoStart' ? `videoStart 5→${write.startSeconds}` : '')),
    ).toEqual(writes);
  });
});
