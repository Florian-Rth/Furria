import { useEffect, useState } from 'react';
import { loadExploreView } from '../components/pin-explore-loader';
import type { PinEngineHandle } from './use-pin-engine';
import { usePinEngine } from './use-pin-engine';

export type PinPageMode = 'experience' | 'fallback';

export interface PinPageState {
  mode: PinPageMode;
  handle: PinEngineHandle;
}

const supportsWebGl2 = (): boolean => {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
};

export const usePinPage = (): PinPageState => {
  const [supported] = useState(supportsWebGl2);
  const handle = usePinEngine();
  const mode = supported && handle.snapshot.phase !== 'failed' ? 'experience' : 'fallback';
  const ready = handle.snapshot.phase === 'ready';
  useEffect(() => {
    if (ready) {
      void loadExploreView().catch(() => {});
    }
  }, [ready]);
  return { mode, handle };
};
