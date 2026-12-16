import type { SceneFactories } from '../../engine/section-scene';
import { createColourScene } from './colour-scene';
import { createExplodeScene } from './explode-scene';
import { createSpecsScene } from './specs-scene';
import { createUniverseScene } from './universe-scene';

export const ACT45_SCENES: SceneFactories = {
  colour: createColourScene,
  explode: createExplodeScene,
  universe: createUniverseScene,
  specs: createSpecsScene,
};
