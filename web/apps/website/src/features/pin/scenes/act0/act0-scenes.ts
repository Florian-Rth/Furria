import type { SceneFactories } from '../../engine/section-scene';
import { createFlightScene } from './flight-scene';
import { createOpeningScene } from './opening-scene';

export const ACT0_SCENES: SceneFactories = {
  opening: createOpeningScene,
  flight: createFlightScene,
};
