import type { RefCallback } from 'react';
import { PIN_CHAPTERS } from '../../../../pin-chapters';
import { useFilmPlayer } from './film-player-context';
import { useFilmVar } from './use-film-var';

export type FilmSegmentState = 'done' | 'current' | 'todo';

export interface FilmSegment {
  key: string;
  state: FilmSegmentState;
}

export interface FilmProgress {
  segments: readonly FilmSegment[];
  barRef: RefCallback<HTMLElement>;
}

const stateOf = (index: number, current: number, ended: boolean): FilmSegmentState => {
  if (ended || index < current) {
    return 'done';
  }
  return index === current ? 'current' : 'todo';
};

export const useFilmProgress = (): FilmProgress => {
  const { snapshot } = useFilmPlayer();
  const barRef = useFilmVar('--pin-chapter-p');
  const ended = snapshot.mode === 'ended';
  return {
    segments: PIN_CHAPTERS.map((chapter, index) => ({
      key: chapter.id,
      state: stateOf(index, snapshot.chapter, ended),
    })),
    barRef,
  };
};
