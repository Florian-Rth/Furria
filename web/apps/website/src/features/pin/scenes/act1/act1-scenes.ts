import type { SceneFactories } from '../../engine/section-scene';
import { createPictureScene } from './picture-scene';

export const ACT1_SCENES: SceneFactories = {
  picture: createPictureScene,
};
