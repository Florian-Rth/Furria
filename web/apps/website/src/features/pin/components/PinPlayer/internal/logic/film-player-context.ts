import { createContext, useContext } from 'react';
import type { PinFilmSnapshot } from '../../../../engine/film/film-store';
import type { PinFilmFacet } from '../../../../engine/pin-engine';
import type { FilmSheets } from './use-film-sheets';

export interface FilmPlayerContextValue {
  film: PinFilmFacet;
  snapshot: PinFilmSnapshot;
  revealed: boolean;
  exploring: boolean;
  sheets: FilmSheets;
}

export const FilmPlayerContext = createContext<FilmPlayerContextValue | null>(null);

export const useFilmPlayer = (): FilmPlayerContextValue => {
  const value = useContext(FilmPlayerContext);
  if (value === null) {
    throw new Error('useFilmPlayer must be used inside PinPlayer');
  }
  return value;
};
