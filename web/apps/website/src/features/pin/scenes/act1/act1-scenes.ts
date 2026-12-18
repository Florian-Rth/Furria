import type { SceneFactories } from '../../engine/section-scene';
import { CHAPTER_2_SHOTS } from '../../film/chapter-2';
import { createPictureScene } from './picture-scene';

export const ACT1_SCENES: SceneFactories = {
  picture: createPictureScene,
};

export const ACT1_FILM = CHAPTER_2_SHOTS;
