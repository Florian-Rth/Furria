import type { SceneFactories } from '../../engine/section-scene';
import { CHAPTER_5_SHOTS } from '../../film/chapter-5';
import { CHAPTER_6_SHOTS } from '../../film/chapter-6';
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

export const ACT4_FILM = CHAPTER_5_SHOTS;

export const ACT5_FILM = CHAPTER_6_SHOTS;
