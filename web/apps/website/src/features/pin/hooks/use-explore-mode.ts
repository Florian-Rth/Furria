import type { PinEngine } from '../engine/pin-engine';

export interface ExploreMode {
  open: () => void;
}

export const useExploreMode = (engine: PinEngine): ExploreMode => ({
  open: engine.openExplore,
});
