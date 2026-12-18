import { useSyncExternalStore } from 'react';
import type { PinFilmSnapshot } from '../engine/film/film-store';
import type { PinEngine } from '../engine/pin-engine';

export const useFilmSnapshot = (engine: PinEngine): PinFilmSnapshot =>
  useSyncExternalStore(engine.film.store.subscribe, engine.film.store.getSnapshot);
