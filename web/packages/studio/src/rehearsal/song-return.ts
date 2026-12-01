import type { SongSettings } from '../document/studio-document';
import { songSettingsOf } from '../models/studio-music';
import type { StudioSong } from '../models/studio-schemas';

export type SongSlot = { kind: 'kept'; songId: number } | { kind: 'returned' };

export interface SongReAdd {
  kind: 'add';
  mediaItemId: number;
  settings: SongSettings;
  slots: readonly SongSlot[];
}

export interface SongSplitOff {
  kind: 'split';
  siblingId: number;
  widened: SongSettings;
  atSeconds: number;
  headSettings: SongSettings;
  tailSettings: SongSettings;
  slots: readonly SongSlot[];
}

export type SongReturn = SongReAdd | SongSplitOff;

interface Sibling {
  song: StudioSong;
  gap: number;
  before: boolean;
}

const orderedOf = (songs: readonly StudioSong[]): StudioSong[] =>
  [...songs].sort((left, right) => left.position - right.position);

const siblingOf = (song: StudioSong, candidate: StudioSong): Sibling | null => {
  if (candidate.songId === song.songId || candidate.mediaItemId !== song.mediaItemId) {
    return null;
  }

  return candidate.endSeconds <= song.startSeconds
    ? { song: candidate, gap: song.startSeconds - candidate.endSeconds, before: true }
    : { song: candidate, gap: candidate.startSeconds - song.endSeconds, before: false };
};

const nearestSiblingOf = (song: StudioSong, songs: readonly StudioSong[]): Sibling | null =>
  songs
    .flatMap((candidate) => siblingOf(song, candidate) ?? [])
    .reduce<Sibling | null>(
      (nearest, sibling) => (nearest === null || sibling.gap < nearest.gap ? sibling : nearest),
      null,
    );

const keptSlotsOf = (songs: readonly StudioSong[]): SongSlot[] =>
  songs.map((song) => ({ kind: 'kept', songId: song.songId }));

const withSlotAt = (slots: readonly SongSlot[], index: number, slot: SongSlot): SongSlot[] => [
  ...slots.slice(0, index),
  slot,
  ...slots.slice(index),
];

const splitOffOf = (
  song: StudioSong,
  sibling: Sibling,
  others: readonly StudioSong[],
  index: number,
): SongSplitOff => {
  const siblingSettings = songSettingsOf(sibling.song);
  const songSettings = songSettingsOf(song);
  const kept = keptSlotsOf(others);

  if (sibling.before) {
    return {
      kind: 'split',
      siblingId: sibling.song.songId,
      widened: { ...siblingSettings, endSeconds: song.endSeconds },
      atSeconds: song.startSeconds,
      headSettings: siblingSettings,
      tailSettings: songSettings,
      slots: withSlotAt(kept, index, { kind: 'returned' }),
    };
  }

  const siblingIndex = others.findIndex((other) => other.songId === sibling.song.songId);
  const returnedInPlace = kept.map(
    (slot, slotIndex): SongSlot => (slotIndex === siblingIndex ? { kind: 'returned' } : slot),
  );

  return {
    kind: 'split',
    siblingId: sibling.song.songId,
    widened: { ...siblingSettings, startSeconds: song.startSeconds },
    atSeconds: song.endSeconds,
    headSettings: songSettings,
    tailSettings: siblingSettings,
    slots: withSlotAt(returnedInPlace, index, { kind: 'kept', songId: sibling.song.songId }),
  };
};

export const songReturnOf = (
  songs: readonly StudioSong[],
  removedSongId: number,
): SongReturn | null => {
  const ordered = orderedOf(songs);
  const index = ordered.findIndex((song) => song.songId === removedSongId);
  const song = ordered[index];
  if (song === undefined) {
    return null;
  }

  const others = ordered.filter((other) => other.songId !== removedSongId);
  const sibling = nearestSiblingOf(song, others);

  return sibling === null
    ? {
        kind: 'add',
        mediaItemId: song.mediaItemId,
        settings: songSettingsOf(song),
        slots: withSlotAt(keptSlotsOf(others), index, { kind: 'returned' }),
      }
    : splitOffOf(song, sibling, others, index);
};

export const songOrderOf = (slots: readonly SongSlot[], returnedSongId: number): number[] =>
  slots.map((slot) => (slot.kind === 'kept' ? slot.songId : returnedSongId));
