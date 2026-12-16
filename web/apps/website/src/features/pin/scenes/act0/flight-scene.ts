import { DEG, easeInOutCubic, lerp, progressIn, smoothstep } from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { BASE_FOV, HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import {
  cameraScratch,
  lerpRect,
  pinScratch,
  placePin,
  rectScratch,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { ENAMEL_CLEARCOAT_ENV } from '../../stage/enamel';
import type { SurfaceLook } from '../../stage/surfaces';
import { SURFACES } from '../../stage/surfaces';
import type { FlightKey } from './flight-path';
import { createFlightPath } from './flight-path';

const FLIGHT_FOV = 42;
const DIVE: readonly [number, number] = [0, 0.12];
const CLIMB: readonly [number, number] = [0.8, 0.9];
const GRAZE_IN: readonly [number, number] = [0.04, 0.14];
const GRAZE_OUT: readonly [number, number] = [0.78, 0.88];
const BLACKOUT: readonly [number, number] = [0.955, 1];
const ENV_PER_MM = 0.012;
const BANK = 12 * DEG;
const FLIGHT_ROUGHNESS = 0.15;
const ONLY_06 = modelWeights(['06']);
const FULL_RECT: StageRect = { x: 0, y: 0, width: 1, height: 1 };
const PHONE_END_RECT: StageRect = { x: 0, y: 0.04, width: 1, height: 0.6 };
const DESKTOP_END_RECT: StageRect = { x: 0.14, y: 0.04, width: 0.72, height: 0.62 };

const ROLL = -26 * DEG;
const ENAMEL_FLIGHT_ENV = 0.6;
const ENAMEL_FLIGHT_CLEARCOAT = 0.22;

const freeOf = (p: number): number =>
  easeInOutCubic(progressIn(p, DIVE[0], DIVE[1])) * (1 - smoothstep(CLIMB[0], CLIMB[1], p));

const KEYS: readonly FlightKey[] = [
  { at: 0.12, eye: [-31, -3.4, 8.5], look: [-15, 0, 1.6], bank: 0 },
  { at: 0.2, eye: [-25, -4.6, 6.4], look: [-14, 0.6, 1.4], bank: ROLL },
  { at: 0.3, eye: [-18, -4.4, 5.6], look: [-7, 0.8, 1.6], bank: ROLL },
  { at: 0.4, eye: [-9, -4.2, 5.6], look: [1.5, 1, 1.8], bank: ROLL * 0.6 },
  { at: 0.52, eye: [0.5, -4, 7.6], look: [10, 1.5, 2], bank: 0 },
  { at: 0.62, eye: [5, -3.2, 6.6], look: [13, 3.2, 1.5], bank: 0 },
  { at: 0.72, eye: [8.5, -3, 6.5], look: [16, 4, 1.5], bank: 0 },
  { at: 0.8, eye: [13.5, 0, 7.4], look: [18.5, 6.5, 2], bank: BANK },
  { at: 0.88, eye: [30, 10, 30], look: [4, 1, 0], bank: 0 },
  { at: 1, eye: [44, 14, 62], look: [0, 0, 0], bank: 0 },
];

export const createFlightScene: SceneFactory = (kit) => {
  const path = createFlightPath(KEYS);
  const camera = cameraScratch();
  const pin = placePin(pinScratch(), HERO_ROTATION, 0, 1);
  const rect = rectScratch();
  const surface: { -readonly [K in keyof SurfaceLook]: SurfaceLook[K] } = { ...SURFACES.goldHero };

  const writeEnamel = (free: number): void => {
    for (const pocket of kit.rig.pockets()) {
      const { uniforms } = pocket.enamel;
      uniforms.uEnvScale.value = lerp(1, ENAMEL_FLIGHT_ENV, free);
      uniforms.uClearcoatEnv.value = lerp(ENAMEL_CLEARCOAT_ENV, ENAMEL_FLIGHT_CLEARCOAT, free);
    }
  };

  return {
    id: 'flight',
    requires: ['06'],
    edges: { in: 'blend', out: 'cut' },
    enter: () => {},
    exit: () => {
      writeEnamel(0);
    },
    update: (frame) => {
      writeEnamel(frame.active ? freeOf(frame.progress) : 0);
    },
    dispose: () => {},
    pose: (frame) => {
      const p = frame.progress;
      const climb = smoothstep(CLIMB[0], CLIMB[1], p);
      const free = freeOf(p);
      const sample = path.sample(p);
      setVec(camera.eye, sample.eye.x, sample.eye.y, sample.eye.z);
      setVec(camera.look, sample.look.x, sample.look.y, sample.look.z);
      const toPinUp = smoothstep(0.8, 0.9, p);
      setVec(
        camera.up,
        0,
        lerp(Math.sin(sample.bank), 1, toPinUp),
        lerp(Math.cos(sample.bank), 0.35, toPinUp),
      );
      camera.free = free;
      camera.fov = lerp(BASE_FOV, FLIGHT_FOV, free);
      camera.dolly = 1;
      surface.roughness = lerp(SURFACES.goldHero.roughness, FLIGHT_ROUGHNESS, free);
      const endRect = isDesktop(frame.viewport) ? DESKTOP_END_RECT : PHONE_END_RECT;
      lerpRect(rect, FULL_RECT, endRect, climb);
      const graze =
        smoothstep(GRAZE_IN[0], GRAZE_IN[1], p) * (1 - smoothstep(GRAZE_OUT[0], GRAZE_OUT[1], p));

      return {
        camera,
        rect,
        pin,
        surface,
        models: ONLY_06,
        envTurn: lerp(0.4, 0.4 + sample.eye.x * ENV_PER_MM, free),
        envIntensity: lerp(1, 1.35, free),
        key: 1.2 + 0.5 * graze,
        rim: lerp(1.6, 2.2, free),
        graze: graze * 0.8,
        grazeElevation: 16 * DEG,
        stageOpacity: 1 - smoothstep(BLACKOUT[0], BLACKOUT[1], p),
      };
    },
  };
};
