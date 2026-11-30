import type { CutRoom } from '@furria/studio/studio-cuts';
import { cutRoomOf } from '@furria/studio/studio-cuts';
import type { SongSettings } from '@furria/studio/studio-document';
import type { StudioSong } from '@furria/studio/studio-schemas';

export interface SongSplitInput {
  songId: number;
  atSeconds: number;
}

export const songSettingsOf = (song: StudioSong): SongSettings => ({
  startSeconds: song.startSeconds,
  endSeconds: song.endSeconds,
  firstBeatSeconds: song.firstBeatSeconds,
  tempoBpm: song.tempoBpm,
});

export const songRoomOf = (songs: readonly StudioSong[], song: StudioSong): CutRoom =>
  cutRoomOf(
    song,
    songs.filter(
      (candidate) => candidate.mediaItemId === song.mediaItemId && candidate.songId !== song.songId,
    ),
    song.durationSeconds,
  );
