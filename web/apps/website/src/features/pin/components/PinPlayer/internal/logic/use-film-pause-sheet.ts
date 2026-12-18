import { useState } from 'react';
import { PIN_PAUSE_COPY } from '../../../../pin-sheet-copy';
import { useFilmPlayer } from './film-player-context';

export interface FilmPauseSheet {
  open: boolean;
  startOverLabel: string;
  onResume: () => void;
  onReplayScene: () => void;
  onChapters: () => void;
  onStartOver: () => void;
}

export const useFilmPauseSheet = (): FilmPauseSheet => {
  const { film, sheets } = useFilmPlayer();
  const [confirming, setConfirming] = useState(false);
  const [wasOpen, setWasOpen] = useState(sheets.pause);
  if (wasOpen !== sheets.pause) {
    setWasOpen(sheets.pause);
    setConfirming(false);
  }
  return {
    open: sheets.pause,
    startOverLabel: confirming ? PIN_PAUSE_COPY.startOverConfirm : PIN_PAUSE_COPY.startOver,
    onResume: film.resume,
    onReplayScene: film.replayScene,
    onChapters: sheets.openChapters,
    onStartOver: () => {
      if (!confirming) {
        setConfirming(true);
        return;
      }
      film.startOver();
    },
  };
};
