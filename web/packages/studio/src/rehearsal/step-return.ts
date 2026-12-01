import type { SongSettings } from '../document/studio-document';
import type { MusicAnchor } from '../models/music-timeline';
import { isStepOnTimeline } from '../models/music-timeline';
import { STEP_BORDER_TOLERANCE_SECONDS } from '../models/step-borders';
import { MIN_CUT_SECONDS } from '../models/studio-cuts';
import { songSettingsOf } from '../models/studio-music';
import type { StudioSong, StudioStep } from '../models/studio-schemas';

export interface LooseStep {
  stepId: number;
  name: string;
  start: MusicAnchor;
  end: MusicAnchor;
}

export interface SongWidening {
  songId: number;
  settings: SongSettings;
}

export interface SongReAdding {
  mediaItemId: number;
  settings: SongSettings;
}

export type ReturnSlot = { kind: 'kept'; songId: number } | { kind: 'added'; mediaItemId: number };

export interface StepReturn {
  widen: SongWidening[];
  add: SongReAdding[];
  order: ReturnSlot[] | null;
}

type Prefer = 'earlier' | 'later';

interface Need {
  mediaItemId: number;
  from: number;
  to: number;
  prefer: Prefer;
  partnerId: number | null;
}

interface Reach {
  from: number;
  to: number;
}

type AddedPlace = { kind: 'after'; songId: number } | { kind: 'before'; songId: number };

const TOLERANCE = STEP_BORDER_TOLERANCE_SECONDS;

export const looseStepsOf = (steps: readonly StudioStep[]): LooseStep[] =>
  steps.flatMap((step) =>
    isStepOnTimeline(step) || step.startAnchor === null || step.endAnchor === null
      ? []
      : [{ stepId: step.stepId, name: step.name, start: step.startAnchor, end: step.endAnchor }],
  );

const holderOf = (songs: readonly StudioSong[], anchor: MusicAnchor): StudioSong | null =>
  songs.find(
    (song) =>
      song.mediaItemId === anchor.sourceMediaItemId &&
      anchor.seconds >= song.startSeconds - TOLERANCE &&
      anchor.seconds <= song.endSeconds + TOLERANCE,
  ) ?? null;

const needOf = (anchor: MusicAnchor, prefer: Prefer, partner: StudioSong | null): Need => ({
  mediaItemId: anchor.sourceMediaItemId,
  from: anchor.seconds,
  to: anchor.seconds,
  prefer,
  partnerId: partner?.songId ?? null,
});

const needsOf = (songs: readonly StudioSong[], { start, end }: LooseStep): Need[] => {
  const startHolder = holderOf(songs, start);
  const endHolder = holderOf(songs, end);
  if (start.sourceMediaItemId !== end.sourceMediaItemId) {
    return [
      ...(startHolder === null ? [needOf(start, 'later', null)] : []),
      ...(endHolder === null ? [needOf(end, 'earlier', null)] : []),
    ];
  }
  if (startHolder === null && endHolder === null) {
    return [
      {
        mediaItemId: start.sourceMediaItemId,
        from: start.seconds,
        to: end.seconds,
        prefer: 'earlier',
        partnerId: null,
      },
    ];
  }
  if (startHolder === null) {
    return [needOf(start, 'later', endHolder)];
  }

  return endHolder === null ? [needOf(end, 'earlier', startHolder)] : [];
};

const nearestOf = (
  need: Need,
  before: StudioSong | undefined,
  after: StudioSong | undefined,
): StudioSong | undefined => {
  if (before === undefined || after === undefined) {
    return before ?? after;
  }

  const toBefore = need.from - before.endSeconds;
  const toAfter = after.startSeconds - need.to;
  if (Math.abs(toBefore - toAfter) >= TOLERANCE) {
    return toBefore < toAfter ? before : after;
  }

  return need.prefer === 'earlier' ? before : after;
};

const songForOf = (need: Need, fileSongs: readonly StudioSong[]): StudioSong | undefined => {
  const inside = fileSongs.find(
    (song) => song.startSeconds > need.from && song.endSeconds < need.to,
  );
  if (inside !== undefined) {
    return inside;
  }

  const before = fileSongs.findLast((song) => song.endSeconds <= need.from + TOLERANCE);
  const after = fileSongs.find((song) => song.startSeconds >= need.to - TOLERANCE);
  const partner = [before, after].find(
    (song) => song !== undefined && song.songId === need.partnerId,
  );

  return partner ?? nearestOf(need, before, after);
};

const widened = (reaches: Map<number, Reach>, key: number, reach: Reach): void => {
  const known = reaches.get(key);
  reaches.set(
    key,
    known === undefined
      ? reach
      : { from: Math.min(known.from, reach.from), to: Math.max(known.to, reach.to) },
  );
};

const addedCutOf = ({ from, to }: Reach): Reach => {
  if (to - from >= MIN_CUT_SECONDS) {
    return { from, to };
  }

  const start = Math.max(0, to - MIN_CUT_SECONDS);

  return { from: start, to: Math.max(to, start + MIN_CUT_SECONDS) };
};

const addedPlaceOf = (
  songs: readonly StudioSong[],
  steps: readonly LooseStep[],
  mediaItemId: number,
): AddedPlace | null => {
  for (const { start, end } of steps) {
    const startHolder = holderOf(songs, start);
    const endHolder = holderOf(songs, end);
    if (end.sourceMediaItemId === mediaItemId && startHolder !== null) {
      return { kind: 'after', songId: startHolder.songId };
    }
    if (start.sourceMediaItemId === mediaItemId && endHolder !== null) {
      return { kind: 'before', songId: endHolder.songId };
    }
  }

  return null;
};

const slotIndexOf = (slots: readonly ReturnSlot[], place: AddedPlace | null): number => {
  if (place === null) {
    return slots.length;
  }

  const index = slots.findIndex((slot) => slot.kind === 'kept' && slot.songId === place.songId);
  if (index < 0) {
    return slots.length;
  }
  if (place.kind === 'before') {
    return index;
  }

  const following = slots.slice(index + 1).findIndex((slot) => slot.kind === 'kept');

  return following < 0 ? slots.length : index + 1 + following;
};

const orderOf = (
  songs: readonly StudioSong[],
  steps: readonly LooseStep[],
  addedIds: readonly number[],
): ReturnSlot[] =>
  addedIds.reduce<ReturnSlot[]>(
    (slots, mediaItemId) => {
      const index = slotIndexOf(slots, addedPlaceOf(songs, steps, mediaItemId));

      return [...slots.slice(0, index), { kind: 'added', mediaItemId }, ...slots.slice(index)];
    },
    [...songs]
      .sort((left, right) => left.position - right.position)
      .map((song): ReturnSlot => ({ kind: 'kept', songId: song.songId })),
  );

export const stepReturnOf = (
  songs: readonly StudioSong[],
  steps: readonly LooseStep[],
): StepReturn | null => {
  const widenings = new Map<number, Reach>();
  const additions = new Map<number, Reach>();

  for (const need of steps.flatMap((step) => needsOf(songs, step))) {
    const fileSongs = songs
      .filter((song) => song.mediaItemId === need.mediaItemId)
      .sort((left, right) => left.startSeconds - right.startSeconds);
    const song = songForOf(need, fileSongs);
    if (song === undefined) {
      widened(additions, need.mediaItemId, { from: need.from, to: need.to });
    } else {
      widened(widenings, song.songId, {
        from: Math.min(song.startSeconds, need.from),
        to: Math.max(song.endSeconds, need.to),
      });
    }
  }
  if (widenings.size === 0 && additions.size === 0) {
    return null;
  }

  const addedIds = [...additions.keys()];

  return {
    widen: songs.flatMap((song) => {
      const reach = widenings.get(song.songId);

      return reach === undefined
        ? []
        : [
            {
              songId: song.songId,
              settings: { ...songSettingsOf(song), startSeconds: reach.from, endSeconds: reach.to },
            },
          ];
    }),
    add: addedIds.flatMap((mediaItemId) => {
      const reach = additions.get(mediaItemId);
      if (reach === undefined) {
        return [];
      }

      const cut = addedCutOf(reach);

      return [
        {
          mediaItemId,
          settings: {
            startSeconds: cut.from,
            endSeconds: cut.to,
            firstBeatSeconds: null,
            tempoBpm: null,
          },
        },
      ];
    }),
    order: addedIds.length === 0 ? null : orderOf(songs, steps, addedIds),
  };
};
