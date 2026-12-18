import type { PinFilmSnapshot } from '../../../../engine/film/film-store';
import type { PinFilmFacet } from '../../../../engine/pin-engine';
import type { FilmPlayerContextValue } from './film-player-context';
import { useFilmKeys } from './use-film-keys';
import { useFilmSheets } from './use-film-sheets';
import { useFilmVisibility } from './use-film-visibility';
import { useWakeLock } from './use-wake-lock';

export const useFilmPlayerRoot = (
  film: PinFilmFacet,
  snapshot: PinFilmSnapshot,
  revealed: boolean,
  exploring: boolean,
): FilmPlayerContextValue => {
  const sheets = useFilmSheets(film, snapshot);
  const context = { film, snapshot, revealed, exploring, sheets };
  useFilmVisibility(film, exploring);
  useWakeLock(snapshot.mode);
  useFilmKeys(context, exploring);
  return context;
};
