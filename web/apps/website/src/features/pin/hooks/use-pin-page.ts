import { useEffect, useState } from 'react';
import { prefetchFilmPlayer } from '../components/PinPlayer/internal/logic/film-player-loaders';
import { loadExploreView } from '../components/pin-explore-loader';
import type { PinFilmSnapshot } from '../engine/film/film-store';
import { useFilmSnapshot } from './use-film-snapshot';
import type { PinEngineHandle } from './use-pin-engine';
import { usePinEngine } from './use-pin-engine';

export interface PinPageState {
  stills: boolean;
  handle: PinEngineHandle;
  film: PinFilmSnapshot;
  revealed: boolean;
}

const supportsWebGl2 = (): boolean => {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
};

export const usePinPage = (): PinPageState => {
  const [supported] = useState(supportsWebGl2);
  const handle = usePinEngine();
  const film = useFilmSnapshot(handle.engine);
  const stills = !supported || handle.snapshot.phase === 'failed';
  const ready = handle.snapshot.phase === 'ready';
  useEffect(() => {
    if (ready) {
      void loadExploreView().catch(() => {});
    }
    if (ready || stills) {
      prefetchFilmPlayer();
    }
  }, [ready, stills]);
  return { stills, handle, film, revealed: stills || ready };
};
