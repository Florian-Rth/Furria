import type { SceneFactories } from '../../engine/section-scene';
import { createOpeningScene } from './opening-scene';

export const ACT0_SCENES: SceneFactories = {
  opening: createOpeningScene,
};
