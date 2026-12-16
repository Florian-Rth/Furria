import { clamp01, DEG, lerp, smoothstep } from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { fitCamera, isDesktop } from '../../engine/pose';
import type { SceneFactory } from '../../engine/section-scene';
import type { Vec3 } from '../../engine/vec';
import { lerp3 } from '../../engine/vec';
import {
  PIN_SPECS_DESKTOP_LEAD_SCREENS,
  PIN_SPECS_LEAD_SCREENS,
  PIN_SPECS_STAGE_WINDOW,
  PIN_TRUE_SIZE_GLIDE,
  PIN_TRUE_SIZE_LEAD_SCREENS,
} from '../../pin-sections';

const AMBIENT_YAW = 12 * DEG;
const AMBIENT_PERIOD = 11;
const BEAT_RECT: StageRect = { x: 0, y: 0, width: 1, height: 0.62 };
const SHEET_PIN_WIDTH = 0.5;
const DESKTOP_COLUMN = { x: 0.03, width: 0.47 };
const DESKTOP_DOLLY = 1.3;
const DESKTOP_RISE = 0.25;
const FRONT_ON: Vec3 = [0, 0, 0];
const SHEET_ROTATION: Vec3 = [8 * DEG, -10 * DEG, 18 * DEG];

const leadScreensOf = (beat: boolean, desktop: boolean): number => {
  if (beat) {
    return PIN_TRUE_SIZE_LEAD_SCREENS;
  }
  return desktop ? PIN_SPECS_DESKTOP_LEAD_SCREENS : PIN_SPECS_LEAD_SCREENS;
};

export const createSpecsScene: SceneFactory = (kit) => ({
  id: 'specs',
  requires: ['06'],
  enter: () => {},
  exit: () => {},
  update: () => {},
  dispose: () => {},
  pose: (frame) => {
    const height = frame.viewport.height;
    const desktop = isDesktop(frame.viewport);
    const beat = kit.trueScaleBeat() && !desktop;
    const lead = leadScreensOf(beat, desktop) * height;
    const blockTop = (lead - frame.anchored) / height;
    const toSheet = beat
      ? smoothstep(PIN_TRUE_SIZE_GLIDE[0] * height, PIN_TRUE_SIZE_GLIDE[1] * height, frame.scrolled)
      : 1;
    const yaw = frame.ambient
      ? AMBIENT_YAW * Math.sin((frame.time * 2 * Math.PI) / AMBIENT_PERIOD)
      : 0;
    const sheetRect: StageRect = desktop
      ? {
          x: DESKTOP_COLUMN.x,
          y: DESKTOP_RISE * clamp01(blockTop),
          width: DESKTOP_COLUMN.width,
          height: 1,
        }
      : {
          x: (1 - SHEET_PIN_WIDTH) / 2,
          y: Math.min(0, blockTop),
          width: SHEET_PIN_WIDTH,
          height: PIN_SPECS_STAGE_WINDOW,
        };

    return {
      camera: fitCamera({ dolly: desktop ? DESKTOP_DOLLY : 1, trueScale: 1 - toSheet }),
      rect: {
        x: lerp(BEAT_RECT.x, sheetRect.x, toSheet),
        y: lerp(BEAT_RECT.y, sheetRect.y, toSheet),
        width: lerp(BEAT_RECT.width, sheetRect.width, toSheet),
        height: lerp(BEAT_RECT.height, sheetRect.height, toSheet),
      },
      pin: {
        position: [0, 0, 0],
        rotation: lerp3(FRONT_ON, SHEET_ROTATION, toSheet),
        spin: [0, yaw * toSheet, 0],
        scale: 1,
      },
      envTurn: 0.4,
    };
  },
});
