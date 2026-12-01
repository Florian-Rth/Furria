import type { CountStep } from '@furria/studio/music-timeline';
import { barOneShiftedOf, tempoScaledOf } from '@furria/studio/music-timeline';
import type { SongSettings } from '@furria/studio/studio-document';
import { songSettingsOf } from '@furria/studio/studio-music';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import type { KkRehearsalEditorMove } from '@furria/ui/KkRehearsalEditor';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import {
  BAR_ONE_EARLIER,
  BAR_ONE_LATER,
  barOneMovedOf,
  beatDetectedOf,
  beatFactOf,
  beatTitleOf,
  NO_BEAT,
  tempoChangedOf,
} from '../edit-copy';
import { chainSongsOf } from '../edit-view';
import type { CountClicks } from './use-count-clicks';
import { useCountClicks } from './use-count-clicks';
import { barOneOf, tempoThroughLineOf } from './use-editor-songs';

const HALF = 0.5;
const DOUBLE = 2;
const SAME_SECONDS = 1e-6;

export interface SongBeatView {
  title: string;
  fact: string;
  barOneHere: (() => void) | null;
  earlier: KkRehearsalEditorMove;
  later: KkRehearsalEditorMove;
  tempoHere: (() => void) | null;
  clicks: CountClicks;
  menu: BeatMenu;
  close: () => void;
}

export interface BeatMenu {
  open: boolean;
  openMenu: () => void;
  close: () => void;
  half: (() => void) | null;
  double: (() => void) | null;
  detected: (() => void) | null;
}

const differs = (left: number | null, right: number | null): boolean =>
  left !== null && right !== null && Math.abs(left - right) > SAME_SECONDS;

export const useSongBeat = (songId: number, onLeave: () => void): SongBeatView | null => {
  const { full, playback, writes, undo } = useEditor();
  const clicks = useCountClicks(playback);
  const [menuOpen, setMenuOpen] = useState(false);
  const chainSong =
    chainSongsOf(full).find((candidate) => candidate.song.songId === songId) ?? null;
  const barOneAtLine = usePlaybackSelection(playback.player, (seconds) =>
    barOneOf(chainSong, seconds),
  );
  const tempoAtLine = usePlaybackSelection(playback.player, (seconds) =>
    tempoThroughLineOf(chainSong, seconds),
  );

  if (chainSong === null) {
    return null;
  }

  const { song, number } = chainSong;
  const before = songSettingsOf(song);
  const busy = writes.cut.isPending;
  const byHand =
    differs(song.firstBeatSeconds, song.analysedFirstBeatSeconds) ||
    differs(song.tempoBpm, song.analysedTempoBpm);
  const writing =
    (settings: Partial<SongSettings>, text: string): (() => void) =>
    () => {
      undo.clear();
      void writes.cut
        .mutateAsync({ songId: song.songId, settings: { ...before, ...settings } })
        .then(() => {
          undo.offer({
            text,
            fact: null,
            run: () => writes.cut.mutateAsync({ songId: song.songId, settings: before }),
          });
        })
        .catch(() => undefined);
    };
  const barOneWrite = (firstBeatSeconds: number | null): (() => void) | null =>
    busy || firstBeatSeconds === null ? null : writing({ firstBeatSeconds }, barOneMovedOf(number));
  const tempoWrite = (tempoBpm: number | null): (() => void) | null =>
    busy || tempoBpm === null ? null : writing({ tempoBpm }, tempoChangedOf(number));
  const shiftOf = (step: CountStep, label: string): KkRehearsalEditorMove => ({
    label,
    onPress: barOneWrite(barOneShiftedOf(song, step)),
  });
  const { analysedFirstBeatSeconds, analysedTempoBpm } = song;
  const detected =
    busy || !byHand || analysedFirstBeatSeconds === null || analysedTempoBpm === null
      ? null
      : writing(
          { firstBeatSeconds: analysedFirstBeatSeconds, tempoBpm: analysedTempoBpm },
          beatDetectedOf(number),
        );

  const closeMenu = (): void => {
    setMenuOpen(false);
  };
  const closingMenu = (action: (() => void) | null): (() => void) | null =>
    action === null
      ? null
      : () => {
          closeMenu();
          action();
        };
  const half = tempoWrite(tempoScaledOf(song, HALF));
  const double = tempoWrite(tempoScaledOf(song, DOUBLE));

  return {
    title: beatTitleOf(chainSong.name),
    fact: song.tempoBpm === null ? NO_BEAT : beatFactOf(song.tempoBpm, byHand),
    barOneHere: barOneWrite(barOneAtLine),
    earlier: shiftOf(-1, BAR_ONE_EARLIER),
    later: shiftOf(1, BAR_ONE_LATER),
    tempoHere: tempoWrite(tempoAtLine),
    clicks,
    menu: {
      open: menuOpen,
      openMenu: () => {
        setMenuOpen(true);
      },
      close: closeMenu,
      half: closingMenu(half),
      double: closingMenu(double),
      detected: closingMenu(detected),
    },
    close: onLeave,
  };
};
