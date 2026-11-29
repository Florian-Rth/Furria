import type { TimelineRange } from '@furria/studio/music-timeline';
import type { SongCrop } from '@furria/studio/song-crop';
import { stepsLosingMusicOf } from '@furria/studio/song-crop';
import {
  cutClockOf,
  cutNudgeLabelOf,
  cutNudgeTextOf,
  songNameOf,
} from '@furria/studio/studio-copy';
import type { CutEdge, CutRoom, CutSpan } from '@furria/studio/studio-cuts';
import {
  EARLIER_CUT_NUDGES,
  LATER_CUT_NUDGES,
  nudgedCutOf,
  trimmedCutOf,
} from '@furria/studio/studio-cuts';
import { songRoomOf, songSettingsOf } from '@furria/studio/studio-music';
import { timedStepsOf } from '@furria/studio/use-studio-playback';
import { useState } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import { cropTitleOf, losingNoteOf, songCroppedOf, withoutMusicOf } from '../edit-copy';
import type { EditorScreen } from './use-editor-screen';

export interface CropNudge {
  key: string;
  text: string;
  label: string;
  disabled: boolean;
  press: () => void;
}

export interface SongCropTools {
  title: string;
  cut: CutSpan;
  startText: string;
  endText: string;
  lengthText: string;
  edge: CutEdge;
  losingNote: string | null;
  earlier: readonly CropNudge[];
  later: readonly CropNudge[];
  room: CutRoom;
  cutAway: readonly TimelineRange[];
  committing: boolean;
  startHere: () => void;
  endHere: () => void;
  switchEdge: () => void;
  done: () => void;
}

const sameCut = (left: CutSpan, right: CutSpan): boolean =>
  left.startSeconds === right.startSeconds && left.endSeconds === right.endSeconds;

const lengthOf = (cut: CutSpan): number => cut.endSeconds - cut.startSeconds;

const MILLISECONDS = 1000;

const cutAwayOf = (cut: CutSpan, length: number): TimelineRange[] =>
  [
    { start: 0, end: cut.startSeconds },
    { start: cut.endSeconds, end: length },
  ].filter((range) => range.end > range.start);

const lengthChangeOf = (before: CutSpan, after: CutSpan): number =>
  Math.round((lengthOf(after) - lengthOf(before)) * MILLISECONDS);

const stepNumbersOf = (full: ActStudio, stepIds: readonly number[]): number[] => {
  const order = timedStepsOf(full.steps).map((step) => step.stepId);

  return stepIds
    .map((stepId) => order.indexOf(stepId) + 1)
    .filter((number) => number > 0)
    .sort((left, right) => left - right);
};

export const useSongCrop = (
  screen: EditorScreen,
  crop: SongCrop<ActStudio>,
  leave: () => void,
): SongCropTools => {
  const { full, playback, undo, writes } = screen;
  const { player } = playback;
  const { song } = crop;
  const saved: CutSpan = { startSeconds: song.startSeconds, endSeconds: song.endSeconds };
  const [draft, setDraft] = useState<CutSpan>(saved);
  const [edge, setEdge] = useState<CutEdge>('start');
  const room = songRoomOf(full.songs, song);
  const losing = stepsLosingMusicOf(crop.steps, draft);
  const number = full.songs.filter((other) => other.position < song.position).length + 1;
  const name = songNameOf(song.fileName);

  const trimHere = (trimmed: CutEdge): void => {
    const next = trimmedCutOf(draft, trimmed, player.position(), room);
    setEdge(trimmed);
    if (next !== null) {
      setDraft(next);
    }
  };
  const nudgeOf = (delta: number): CropNudge => {
    const next = nudgedCutOf(draft, edge, delta, room);

    return {
      key: String(delta),
      text: cutNudgeTextOf(delta),
      label: cutNudgeLabelOf(edge, delta),
      disabled: next === null,
      press: () => {
        if (next !== null) {
          setDraft(next);
        }
      },
    };
  };

  return {
    title: cropTitleOf(name),
    cut: draft,
    startText: cutClockOf(draft.startSeconds),
    endText: cutClockOf(draft.endSeconds),
    lengthText: cutClockOf(lengthOf(draft)),
    edge,
    losingNote: losingNoteOf(stepNumbersOf(full, losing)),
    earlier: EARLIER_CUT_NUDGES.map(nudgeOf),
    later: LATER_CUT_NUDGES.map(nudgeOf),
    room,
    cutAway: cutAwayOf(draft, crop.studio.music.lengthSeconds),
    committing: writes.cut.isPending,
    startHere: () => {
      trimHere('start');
    },
    endHere: () => {
      trimHere('end');
    },
    switchEdge: () => {
      setEdge((current) => (current === 'start' ? 'end' : 'start'));
    },
    done: () => {
      if (sameCut(draft, saved)) {
        leave();
        return;
      }
      const before = songSettingsOf(song);
      const after = { ...before, ...draft };
      undo.clear();
      void writes.cut
        .mutateAsync({ songId: song.songId, settings: after })
        .then(() => {
          undo.offer({
            text: songCroppedOf(number, lengthChangeOf(saved, draft)),
            fact: withoutMusicOf(losing.length),
            run: () => writes.cut.mutateAsync({ songId: song.songId, settings: before }),
          });
          leave();
        })
        .catch(() => undefined);
    },
  };
};
