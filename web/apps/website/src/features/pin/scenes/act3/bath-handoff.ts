import { DEG, easeInOutSine, lerp, progressIn } from '../../engine/easing';
import type { StageRect, Viewport } from '../../engine/pose';
import { isDesktop, stageRectOf } from '../../engine/pose';
import type { CameraScratch } from '../../engine/pose-scratch';
import { resetCamera, setVec } from '../../engine/pose-scratch';
import type { Vec3 } from '../../engine/vec';
import type { SurfaceLook } from '../../stage/surfaces';
import { SURFACES } from '../../stage/surfaces';

export const HANG_DOWN: Vec3 = [0, 12 * DEG, 90 * DEG];
export const LIFT_Y = 86;
export const HERO_Y = 175;
export const DETACH_MM = 240;
export const DRIP_TIP_Y = -23;

export const COPPER_CRYSTAL: SurfaceLook = {
  ...SURFACES.copperGrown,
  mottle: 0.16,
  sparkle: 0.5,
};

export interface CameraKey {
  at: number;
  centre: Vec3;
  half: Vec3;
  azimuth: number;
  elevation: number;
}

export const APPARATUS_KEY = {
  centre: [-74, -8, 0],
  half: [128, 70, 48],
  azimuth: 24 * DEG,
  elevation: 11 * DEG,
} as const;

export const WAIT_RECT_PHONE: StageRect = { x: 0, y: 0.03, width: 1, height: 0.58 };

export const WAIT_LIGHT = {
  envIntensity: 0.62,
  envTurn: 0.5,
  key: 0.95,
  rim: 1.8,
  stageLight: 0.45,
  shimmer: 0.6,
  plateGlow: 0.3,
  bubbles: 0.3,
} as const;

export const waitRectOf = (viewport: Viewport): StageRect =>
  isDesktop(viewport) ? stageRectOf('split', viewport) : WAIT_RECT_PHONE;

const TURN_PER_METAL = 0.8;
const METALS_DESKTOP_RECT: StageRect = { x: 0.2, y: 0.07, width: 0.6, height: 0.6 };
const DRIFT_END = 0.6;
const DRIFT_AZIMUTH = 7 * DEG;
const PUSH_FROM = 1.12;

export const METALS_TURN_PER_METAL = TURN_PER_METAL;
export const METALS_ENV_START = 2 * Math.PI - 1.2 - 3 * TURN_PER_METAL;

export const METALS_ENTRY_LIGHT = {
  envIntensity: 1,
  key: 1.2,
  rim: 1.6,
  stageLight: 0.7,
} as const;

export const COPPER_TINT: Vec3 = [1, 0.9, 0.78];

export const metalsRectOf = (viewport: Viewport): StageRect =>
  isDesktop(viewport) ? METALS_DESKTOP_RECT : stageRectOf('under', viewport);

export const writeMetalsCamera = (camera: CameraScratch, p: number, desktop: boolean): void => {
  resetCamera(camera);
  const drift = easeInOutSine(progressIn(p, 0, DRIFT_END));
  camera.azimuth = lerp(-DRIFT_AZIMUTH, DRIFT_AZIMUTH, drift);
  camera.elevation = lerp(4 * DEG, 0, drift);
  camera.dolly = (desktop ? 1.08 : 1.04) * lerp(PUSH_FROM, 1, drift);
};

export const swayOf = (ambient: boolean, time: number): number =>
  ambient ? Math.sin(time * 0.6) * 2.5 * DEG : 0;

export interface Key {
  at: number;
  value: number;
}

export const keyedAt = (keys: readonly Key[], p: number): number => {
  const first = keys[0];
  if (first === undefined) {
    return 0;
  }
  let previous = first;
  for (const key of keys) {
    if (p <= key.at) {
      if (key === previous) {
        return key.value;
      }
      const local = easeInOutSine(progressIn(p, previous.at, key.at));
      return lerp(previous.value, key.value, local);
    }
    previous = key;
  }
  return previous.value;
};

export const writeKeyedCamera = (
  camera: CameraScratch,
  keys: readonly CameraKey[],
  p: number,
): void => {
  resetCamera(camera);
  camera.box = 1;
  camera.boxWorld = 1;
  const first = keys[0];
  if (first === undefined) {
    return;
  }
  let from = first;
  let to = first;
  for (const key of keys) {
    to = key;
    if (p <= key.at) {
      break;
    }
    from = key;
  }
  const local = from === to ? 0 : easeInOutSine(progressIn(p, from.at, to.at));
  setVec(
    camera.boxCentre,
    lerp(from.centre[0], to.centre[0], local),
    lerp(from.centre[1], to.centre[1], local),
    lerp(from.centre[2], to.centre[2], local),
  );
  setVec(
    camera.boxHalf,
    lerp(from.half[0], to.half[0], local),
    lerp(from.half[1], to.half[1], local),
    lerp(from.half[2], to.half[2], local),
  );
  camera.azimuth = lerp(from.azimuth, to.azimuth, local);
  camera.elevation = lerp(from.elevation, to.elevation, local);
};
