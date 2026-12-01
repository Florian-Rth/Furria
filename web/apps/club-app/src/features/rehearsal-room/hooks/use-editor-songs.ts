import { barOneAtOf, tempoThroughOf } from '@furria/studio/music-timeline';
import { songReturnOf } from '@furria/studio/song-return';
import { splitPointOf } from '@furria/studio/studio-cuts';
import { songSettingsOf } from '@furria/studio/studio-music';
import type { KkRehearsalEditorMove } from '@furria/ui/KkRehearsalEditor';
import { useState } from 'react';
import {
  insertLabelOf,
  moveDownLabelOf,
  moveUpLabelOf,
  removeLabelOf,
  SONGS_REORDERED,
  songRemovedOf,
  songSplitOf,
  withoutMusicOf,
} from '../edit-copy';
import type { ChainSong } from '../edit-view';
import { chainSongAt, chainSongsOf, songStepCountOf } from '../edit-view';
import type { EditorScreen } from './use-editor-screen';

export interface SongListRow {
  key: number;
  number: number;
  name: string;
  meta: string;
  up: KkRehearsalEditorMove;
  down: KkRehearsalEditorMove;
  remove: KkRehearsalEditorMove;
  insert: SongInsert;
}

export interface SongInsert {
  label: string;
  onPress: () => void;
}

export interface EditorSongs {
  chain: readonly ChainSong[];
  selected: ChainSong | null;
  select: (songId: number) => void;
  unselect: () => void;
  busy: boolean;
  split: () => void;
  crop: () => void;
  beat: () => void;
  remove: () => void;
  rows: readonly SongListRow[];
}

type MoveDirection = -1 | 1;

export const splitAtOf = (chainSong: ChainSong | null, seconds: number): number | null => {
  if (chainSong === null) {
    return null;
  }

  const { segment, song } = chainSong;
  const inside = seconds >= segment.timelineStart && seconds <= segment.timelineEnd;

  return inside
    ? splitPointOf(song, segment.sourceStart + (seconds - segment.timelineStart))
    : null;
};

const songSecondsAtOf = (chainSong: ChainSong | null, seconds: number): number | null => {
  if (chainSong === null) {
    return null;
  }

  const { segment } = chainSong;
  const inside = seconds >= segment.timelineStart && seconds <= segment.timelineEnd;

  return inside ? segment.sourceStart + (seconds - segment.timelineStart) : null;
};

export const barOneOf = (chainSong: ChainSong | null, seconds: number): number | null => {
  const at = songSecondsAtOf(chainSong, seconds);

  return chainSong === null || at === null ? null : barOneAtOf(chainSong.song, at);
};

export const tempoThroughLineOf = (chainSong: ChainSong | null, seconds: number): number | null => {
  const at = songSecondsAtOf(chainSong, seconds);

  return chainSong === null || at === null ? null : tempoThroughOf(chainSong.song, at);
};

const movedOf = (order: readonly number[], index: number, direction: MoveDirection): number[] => {
  const moved = [...order];
  const target = index + direction;
  const here = moved[index];
  const there = moved[target];
  if (here === undefined || there === undefined) {
    return moved;
  }
  moved[index] = there;
  moved[target] = here;

  return moved;
};

export const useEditorSongs = (
  screen: EditorScreen,
  openCrop: (songId: number) => void,
  openBeat: (songId: number) => void,
  onInsert: (beforeSongId: number | null) => void,
): EditorSongs => {
  const { full, playback, undo, writes } = screen;
  const { player } = playback;
  const chain = chainSongsOf(full);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = chain.find((chainSong) => chainSong.song.songId === selectedId) ?? null;
  const busy = [
    writes.cut,
    writes.split,
    writes.unsplit,
    writes.order,
    writes.add,
    writes.remove,
    writes.bringBack,
    writes.replace,
  ].some((write) => write.isPending);
  const order = chain.map((chainSong) => chainSong.song.songId);

  const removeSong = ({ song, segment, number }: ChainSong): void => {
    const plan = songReturnOf(full.songs, song.songId);
    const losing = songStepCountOf(full, segment);
    undo.clear();
    setSelectedId(null);
    void writes.remove
      .mutateAsync([song.songId])
      .then(() => {
        if (plan !== null) {
          undo.offer({
            text: songRemovedOf(number),
            fact: withoutMusicOf(losing),
            run: () => writes.bringBack.mutateAsync(plan),
          });
        }
      })
      .catch(() => undefined);
  };

  const move = (index: number, direction: MoveDirection): void => {
    const moved = movedOf(order, index, direction);
    undo.clear();
    void writes.order
      .mutateAsync(moved)
      .then(() => {
        undo.offer({
          text: SONGS_REORDERED,
          fact: null,
          run: () => writes.order.mutateAsync(order),
        });
      })
      .catch(() => undefined);
  };
  const moveOf = (
    index: number,
    direction: MoveDirection,
    label: string,
  ): KkRehearsalEditorMove => ({
    label,
    onPress:
      order[index + direction] === undefined
        ? null
        : () => {
            move(index, direction);
          },
  });

  return {
    chain,
    selected,
    select: (songId) => {
      setSelectedId((current) => (current === songId ? null : songId));
    },
    unselect: () => {
      setSelectedId(null);
    },
    busy,
    split: () => {
      const atSeconds = splitAtOf(selected, player.position());
      if (selected === null || atSeconds === null) {
        return;
      }
      const { song, number } = selected;
      undo.clear();
      void writes.split
        .mutateAsync({ songId: song.songId, atSeconds })
        .then((tail) => {
          undo.offer({
            text: songSplitOf(number),
            fact: null,
            run: () =>
              writes.unsplit.mutateAsync({
                firstSongId: song.songId,
                firstSettings: songSettingsOf(song),
                secondSongId: tail.songId,
              }),
          });
        })
        .catch(() => undefined);
    },
    crop: () => {
      if (selected === null) {
        return;
      }
      if (chainSongAt(chain, player.position())?.song.songId !== selected.song.songId) {
        player.seek(selected.segment.timelineStart);
      }
      undo.clear();
      openCrop(selected.song.songId);
    },
    beat: () => {
      if (selected !== null) {
        openBeat(selected.song.songId);
      }
    },
    remove: () => {
      if (selected !== null) {
        removeSong(selected);
      }
    },
    rows: chain.map((chainSong, index) => ({
      key: chainSong.song.songId,
      number: chainSong.number,
      name: chainSong.name,
      meta: chainSong.meta,
      up: moveOf(index, -1, moveUpLabelOf(chainSong.name)),
      down: moveOf(index, 1, moveDownLabelOf(chainSong.name)),
      remove: {
        label: removeLabelOf(chainSong.name),
        onPress: () => {
          removeSong(chainSong);
        },
      },
      insert: {
        label: insertLabelOf(chainSong.name),
        onPress: () => {
          onInsert(chainSong.song.songId);
        },
      },
    })),
  };
};
