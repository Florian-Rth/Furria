import type { StageRect, Viewport } from '../../engine/pose';
import { isDesktop, stageRectOf } from '../../engine/pose';

export const COLOUR_TO_EXPLODE_DOLLY = 1.25;

const PHONE_HANDOFF_RECT: StageRect = { x: 0.07, y: 0.1, width: 0.86, height: 0.54 };

export const handoffRectOf = (viewport: Viewport): StageRect =>
  isDesktop(viewport) ? stageRectOf('split', viewport) : PHONE_HANDOFF_RECT;

const PHONE_FINALE_RECT: StageRect = { x: 0.06, y: 0.27, width: 0.88, height: 0.44 };
const DESKTOP_FINALE_RECT: StageRect = { x: 0.48, y: 0.14, width: 0.48, height: 0.72 };

export const colourFinaleRectOf = (viewport: Viewport): StageRect =>
  isDesktop(viewport) ? DESKTOP_FINALE_RECT : PHONE_FINALE_RECT;
