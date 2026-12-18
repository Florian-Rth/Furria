import { useState } from 'react';
import type { PinFilmSnapshot } from '../../../../engine/film/film-store';
import type { PinFilmFacet } from '../../../../engine/pin-engine';

export interface FilmSheets {
  chapters: boolean;
  pause: boolean;
  openChapters: () => void;
  closeChapters: () => void;
  chooseChapter: (chapter: number) => void;
  toEnd: () => void;
}

export const useFilmSheets = (film: PinFilmFacet, snapshot: PinFilmSnapshot): FilmSheets => {
  const [chapters, setChapters] = useState(false);
  const [pausedForSheet, setPausedForSheet] = useState(false);
  const leave = (): void => {
    setChapters(false);
    setPausedForSheet(false);
  };
  return {
    chapters,
    pause: snapshot.mode === 'paused' && !chapters,
    openChapters: () => {
      if (chapters) {
        return;
      }
      const pausing = snapshot.mode !== 'paused' && snapshot.canPause;
      if (pausing) {
        film.pause();
      }
      setPausedForSheet(pausing);
      setChapters(true);
    },
    closeChapters: () => {
      if (pausedForSheet) {
        film.resume();
      }
      leave();
    },
    chooseChapter: (chapter) => {
      leave();
      film.jumpChapter(chapter);
    },
    toEnd: () => {
      leave();
      film.end();
    },
  };
};
