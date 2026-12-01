import { produce } from 'immer';
import { describe, expect, it } from 'vitest';
import type { Studio } from '../models/studio-schemas';
import { documentOf, studioOf } from './document-projection';
import type { StudioChange } from './studio-changes';
import { applyChange } from './studio-changes';

const urls = { normalised: '/n', preview: '/p', peaks: '/k' };

const song = (songId: number, position: number, startSeconds: number, endSeconds: number) => ({
  songId,
  mediaItemId: songId,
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

const step = (stepId: number, startSeconds: number, endSeconds: number) => ({
  stepId,
  name: '',
  startSeconds,
  endSeconds,
  placement: 'onTimeline' as const,
  endPlacement: 'onTimeline' as const,
  startAnchor: null,
  endAnchor: null,
  startNeedsCheck: false,
  endNeedsCheck: false,
});

const base: Studio = {
  music: { lengthSeconds: 30 },
  songs: [song(1, 0, 10, 30), song(2, 1, 0, 10)],
  steps: [step(11, 0, 8), step(12, 8, 16), step(13, 16, 30)],
  spots: [
    { spotId: 31, number: 1, person: null },
    { spotId: 32, number: 2, person: null },
  ],
  videos: [],
  choreography: { version: 4, tracks: [{ spotId: 32, keyframes: [] }] },
  stage: null,
};

const projected = (...changes: StudioChange[]): Studio =>
  studioOf(
    base,
    produce(documentOf(base), (draft) => {
      for (const change of changes) {
        applyChange(draft, change);
      }
    }),
  );

describe('studioOf', () => {
  it('gives back the studio it was made from', () => {
    expect(projected()).toEqual(base);
  });

  it('places a split step right after the step it splits', () => {
    const studio = projected({ kind: 'stepSplit', stepId: 13, newStepId: -1, atSeconds: 20 });

    expect(
      studio.steps.map((known) => [known.stepId, known.startSeconds, known.endSeconds]),
    ).toEqual([
      [11, 0, 8],
      [12, 8, 16],
      [13, 16, 20],
      [-1, 20, 30],
    ]);
  });

  it('follows song cuts and order with the music length and positions', () => {
    const studio = projected(
      {
        kind: 'songSettings',
        songId: 1,
        startSeconds: 10,
        endSeconds: 20,
        firstBeatSeconds: 0.5,
        tempoBpm: 120,
      },
      { kind: 'songOrder', songIds: [2, 1] },
    );

    expect([
      studio.music.lengthSeconds,
      studio.songs.map((known) => [known.songId, known.position]),
      studio.steps.map((known) => [known.stepId, known.endSeconds, known.endPlacement]),
    ]).toEqual([
      20,
      [
        [1, 1],
        [2, 0],
      ],
      [
        [11, 8, 'onTimeline'],
        [12, 16, 'onTimeline'],
        [13, null, 'cutAway'],
      ],
    ]);
  });
});
