import { describe, expect, it } from 'vitest';
import type { StudioSong } from '../models/studio-schemas';
import { songOrderOf, songReturnOf } from './song-return';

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

const settings = (startSeconds: number, endSeconds: number, firstBeatSeconds: number) => ({
  startSeconds,
  endSeconds,
  firstBeatSeconds,
  tempoBpm: 120,
});

describe('songReturnOf', () => {
  it('adds the file again with its cut where the song stood when no other song plays it', () => {
    const chain = [song(1, 10, 0, 0, 60), song(2, 20, 1, 5, 50), song(3, 30, 2, 0, 40)];

    expect(songReturnOf(chain, 2)).toEqual({
      kind: 'add',
      mediaItemId: 20,
      settings: settings(5, 50, 5.5),
      slots: [{ kind: 'kept', songId: 1 }, { kind: 'returned' }, { kind: 'kept', songId: 3 }],
    });
  });

  it('splits the song off the earlier half of its file', () => {
    const chain = [song(1, 10, 0, 0, 60), song(2, 10, 1, 60, 90), song(3, 30, 2, 0, 40)];

    expect(songReturnOf(chain, 2)).toEqual({
      kind: 'split',
      siblingId: 1,
      widened: settings(0, 90, 0.5),
      atSeconds: 60,
      headSettings: settings(0, 60, 0.5),
      tailSettings: settings(60, 90, 60.5),
      slots: [{ kind: 'kept', songId: 1 }, { kind: 'returned' }, { kind: 'kept', songId: 3 }],
    });
  });

  it('splits the song off the later half of its file and hands that half a new song', () => {
    const chain = [song(1, 10, 0, 20, 60), song(2, 30, 1, 0, 40), song(3, 10, 2, 70, 90)];

    expect(songReturnOf(chain, 1)).toEqual({
      kind: 'split',
      siblingId: 3,
      widened: settings(20, 90, 70.5),
      atSeconds: 60,
      headSettings: settings(20, 60, 20.5),
      tailSettings: settings(70, 90, 70.5),
      slots: [{ kind: 'kept', songId: 3 }, { kind: 'kept', songId: 2 }, { kind: 'returned' }],
    });
  });

  it.each([
    { name: 'the later half is nearer', removed: song(2, 10, 1, 40, 50), siblingId: 3 },
    { name: 'the earlier half is nearer', removed: song(2, 10, 1, 32, 42), siblingId: 1 },
  ])('splits off the nearest other part of the file when $name', ({ removed, siblingId }) => {
    const chain = [song(1, 10, 0, 0, 30), removed, song(3, 10, 2, 52, 80)];

    expect(songReturnOf(chain, 2)).toMatchObject({ kind: 'split', siblingId });
  });

  it('finds nothing to bring back for a song that is not in the music', () => {
    expect(songReturnOf([song(1, 10, 0, 0, 60)], 9)).toBeNull();
  });
});

describe('songOrderOf', () => {
  it('puts the returned song into its slot', () => {
    expect(
      songOrderOf(
        [{ kind: 'kept', songId: 4 }, { kind: 'returned' }, { kind: 'kept', songId: 2 }],
        9,
      ),
    ).toEqual([4, 9, 2]);
  });
});
