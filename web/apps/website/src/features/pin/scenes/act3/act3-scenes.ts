import type { SceneFactories } from '../../engine/section-scene';
import { CHAPTER_4_SHOTS } from '../../film/chapter-4';
import { createBathScene } from './bath-scene';
import { createMetalsScene } from './metals-scene';
import { createSagaScene } from './saga-scene';

export const ACT3_SCENES: SceneFactories = {
  bath: createBathScene,
  saga: createSagaScene,
  metals: createMetalsScene,
};

export const ACT3_FILM = CHAPTER_4_SHOTS;
