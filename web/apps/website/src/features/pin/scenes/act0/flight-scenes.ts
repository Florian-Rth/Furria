import type { SceneFactories } from '../../engine/section-scene';
import { createFlightScene } from './flight-scene';

export const FLIGHT_SCENES: SceneFactories = {
  flight: createFlightScene,
};
