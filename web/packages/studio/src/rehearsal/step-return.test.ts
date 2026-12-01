import { describe, expect, it } from 'vitest';
import type { StudioSong } from '../models/studio-schemas';
import type { LooseStep, SongReAdding, SongWidening } from './step-return';
import { stepReturnOf } from './step-return';

const urls = { normalised: '/n', preview: '/p', peaks: '/k' };

const song = (
  songId: number,
  mediaItemId: number,
  position: number,
  startSeconds: number,
  endSeconds: number,
): StudioSong => ({
  songId,
  mediaItemId,
  position,
  startSeconds,
  endSeconds,
  firstBeatSeconds: startSeconds + 0.5,
  tempoBpm: 120,
  analysedFirstBeatSeconds: startSeconds + 0.5,
  analysedTempoBpm: 120,
  state: 'ready',
  durationSeconds: 200,
  fileName: 'song.mp3',
  name: null,
  urls,
});

const step = (stepId: number, start: [number, number], end: [number, number]): LooseStep => ({
  stepId,
  name: '',
  start: { sourceMediaItemId: start[0], seconds: start[1] },
  end: { sourceMediaItemId: end[0], seconds: end[1] },
});

const widening = (
  songId: number,
  startSeconds: number,
  endSeconds: number,
  beat: number,
): SongWidening => ({
  songId,
  settings: { startSeconds, endSeconds, firstBeatSeconds: beat, tempoBpm: 120 },
});

const adding = (mediaItemId: number, startSeconds: number, endSeconds: number): SongReAdding => ({
  mediaItemId,
  settings: { startSeconds, endSeconds, firstBeatSeconds: null, tempoBpm: null },
});

describe('stepReturnOf', () => {
  it.each([
    {
      name: 'after its end',
      steps: [step(7, [10, 62], [10, 70]), step(8, [10, 70], [10, 81])],
      expected: widening(1, 20, 81, 20.5),
    },
    {
      name: 'before its start',
      steps: [step(7, [10, 5], [10, 15])],
      expected: widening(1, 5, 60, 20.5),
    },
  ])('widens the song over the steps its crop cut away $name', ({ steps, expected }) => {
    const songs = [song(1, 10, 0, 20, 60)];

    expect(stepReturnOf(songs, steps)).toEqual({ widen: [expected], add: [], order: null });
  });

  it('widens only to the start of a step whose end still plays in the next song', () => {
    const songs = [song(1, 10, 0, 0, 50), song(2, 20, 1, 0, 40)];

    expect(stepReturnOf(songs, [step(7, [10, 55], [20, 5])])).toEqual({
      widen: [widening(1, 0, 55, 0.5)],
      add: [],
      order: null,
    });
  });

  it('widens the part of the file that still plays the other border of the step', () => {
    const songs = [song(1, 10, 0, 0, 34), song(2, 10, 1, 40, 60)];

    expect(stepReturnOf(songs, [step(7, [10, 35], [10, 45])])?.widen).toEqual([
      widening(2, 35, 60, 40.5),
    ]);
  });

  it.each([
    { name: 'the earlier part is nearer', steps: [step(7, [10, 11], [10, 17])], songId: 1 },
    { name: 'the later part is nearer', steps: [step(7, [10, 14], [10, 19])], songId: 3 },
    { name: 'both are as near', steps: [step(7, [10, 12], [10, 18])], songId: 1 },
  ])(
    'widens one part of the file over a step between two of its parts when $name',
    ({ steps, songId }) => {
      const songs = [song(1, 10, 0, 0, 10), song(3, 10, 1, 20, 30)];

      expect(stepReturnOf(songs, steps)?.widen.map((entry) => entry.songId)).toEqual([songId]);
    },
  );

  it('adds a removed file back at the end, cut to the steps it holds', () => {
    const songs = [song(1, 10, 0, 0, 60)];

    expect(stepReturnOf(songs, [step(7, [30, 10], [30, 20]), step(8, [30, 20], [30, 32])])).toEqual(
      {
        widen: [],
        add: [adding(30, 10, 32)],
        order: [
          { kind: 'kept', songId: 1 },
          { kind: 'added', mediaItemId: 30 },
        ],
      },
    );
  });

  it.each([
    {
      name: 'after the song a step crosses from',
      steps: [step(7, [10, 55], [30, 5])],
      cut: adding(30, 4.5, 5),
      order: [
        { kind: 'kept', songId: 1 },
        { kind: 'added', mediaItemId: 30 },
        { kind: 'kept', songId: 2 },
      ],
    },
    {
      name: 'before the song a step crosses into',
      steps: [step(7, [30, 80], [20, 3])],
      cut: adding(30, 79.5, 80),
      order: [
        { kind: 'kept', songId: 1 },
        { kind: 'added', mediaItemId: 30 },
        { kind: 'kept', songId: 2 },
      ],
    },
  ])('puts a removed file back $name', ({ steps, cut, order }) => {
    const songs = [song(1, 10, 0, 0, 60), song(2, 20, 1, 0, 40)];

    expect(stepReturnOf(songs, steps)).toEqual({ widen: [], add: [cut], order });
  });

  it('finds nothing to bring back when every border of the step still has its music', () => {
    const songs = [song(2, 20, 0, 0, 40), song(1, 10, 1, 0, 60)];

    expect(stepReturnOf(songs, [step(7, [10, 50], [20, 5])])).toBeNull();
  });
});
