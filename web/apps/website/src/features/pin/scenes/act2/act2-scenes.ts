import type { SceneFactories } from '../../engine/section-scene';
import { CHAPTER_3_SHOTS } from '../../film/chapter-3';
import { createBackboneScene } from './backbone-scene';
import { createPrintScene } from './print-scene';

export const ACT2_SCENES: SceneFactories = {
  backbone: createBackboneScene,
  print: createPrintScene,
};

export const ACT2_FILM = CHAPTER_3_SHOTS;
