import { songRoomOf } from '@furria/studio/studio-music';
import type { StudioSong } from '@furria/studio/studio-schemas';
import { describe, expect, it } from 'vitest';

const songOf = (songId: number, position: number, firstBeat: number | null = 0.5): StudioSong => ({
  songId,
  mediaItemId: songId * 10,
  position,
  startSeconds: 10,
  endSeconds: 70,
  firstBeatSeconds: firstBeat,
  tempoBpm: 120,
  analysedFirstBeatSeconds: firstBeat,
  analysedTempoBpm: 120,
  state: 'ready',
  durationSeconds: 90,
  fileName: `song-${songId}.mp3`,
  name: null,
  urls: { normalised: '/n', preview: '/p', peaks: '/k' },
});

describe('songRoomOf', () => {
  const half = (songId: number, startSeconds: number, endSeconds: number): StudioSong => ({
    ...songOf(songId, songId),
    mediaItemId: 10,
    startSeconds,
    endSeconds,
  });
  const songs = [half(1, 5, 20), half(2, 30, 50), half(3, 60, 80), songOf(4, 3)];

  it.each([
    [1, { lowest: 0, highest: 30 }],
    [2, { lowest: 20, highest: 60 }],
    [3, { lowest: 50, highest: 90 }],
  ])('lets song %s reach %o of its file', (songId, expected) => {
    const song = songs.find((candidate) => candidate.songId === songId);

    expect(song === undefined ? null : songRoomOf(songs, song)).toEqual(expected);
  });
});
