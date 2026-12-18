import {
  DEG,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { BASE_FOV, HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import { cameraScratch, pinScratch, placePin, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { Vec3 } from '../../engine/vec';
import { ENAMEL_CLEARCOAT_ENV } from '../../stage/enamel';
import type { SurfaceLook } from '../../stage/surfaces';
import { SURFACES } from '../../stage/surfaces';

interface FlightPass {
  window: readonly [number, number];
  eye: readonly [Vec3, Vec3];
  look: readonly [Vec3, Vec3];
  bank: readonly [number, number];
  turn: readonly [number, number];
  elevation: readonly [number, number];
  key: number;
  env: number;
  rim: number;
  graze: number;
  peak: number;
}

const PHONE_FLIGHT_FOV = 27;
const DESKTOP_FLIGHT_FOV = 18;
const FADE_IN = 0.04;
const FADE_OUT = 0.03;
const CUT_AT = 0.65;
const OPEN: readonly [number, number] = [0.69, 0.705];
const RIM_UP: readonly [number, number] = [0.69, 0.72];
const FLOOD: readonly [number, number] = [0.72, 0.8];
const SWEEP: readonly [number, number] = [0.69, 0.84];
const HALO: readonly [number, number] = [0.74, 0.86];
const SETTLE: readonly [number, number] = [0.69, 0.955];
const BLACKOUT: readonly [number, number] = [0.955, 1];
const RIM_PEAK = 2.8;
const RIM_REST = 1.6;
const KEY_REST = 1.2;
const FLASH_FROM = -0.6;
const FLASH_PEAK = 1.1;
const FLASH_REST = 0.4;
const FLASH_SPLIT = 0.55;
const REVEAL_ENV_FROM = 0.04;
const REVEAL_DOLLY = 1.12;
const REVEAL_YAW = -14 * DEG;
const FLIGHT_ROUGHNESS = 0.08;
const ENAMEL_FLIGHT_ENV = 0.35;
const ENAMEL_FLIGHT_CLEARCOAT = 0.18;
const ONLY_06 = modelWeights(['06']);
const FULL_RECT: StageRect = { x: 0, y: 0, width: 1, height: 1 };
const PHONE_END_RECT: StageRect = { x: 0, y: 0.04, width: 1, height: 0.6 };
const DESKTOP_END_RECT: StageRect = { x: 0.14, y: 0.04, width: 0.72, height: 0.62 };

const FIRST_PASS: FlightPass = {
  window: [0.05, 0.235],
  eye: [
    [-21, -2.4, 3.8],
    [-16.5, -2.1, 3.6],
  ],
  look: [
    [-12, 0.4, 1.6],
    [-7.5, 0.8, 1.6],
  ],
  bank: [-14 * DEG, -20 * DEG],
  turn: [-0.2, 0.6],
  elevation: [3 * DEG, 9 * DEG],
  key: 1.5,
  env: 0.02,
  rim: 0.25,
  graze: 1,
  peak: 0.7,
};

const PASSES: readonly FlightPass[] = [
  FIRST_PASS,
  {
    window: [0.275, 0.44],
    eye: [
      [3, -2.4, 4],
      [-1, -2.6, 4.2],
    ],
    look: [
      [9, 1.8, 1.6],
      [5, 1.2, 1.6],
    ],
    bank: [10 * DEG, 4 * DEG],
    turn: [1.4, 0.6],
    elevation: [10 * DEG, 4 * DEG],
    key: 1.4,
    env: 0.025,
    rim: 0.5,
    graze: 1,
    peak: 0.8,
  },
  {
    window: [0.48, 0.62],
    eye: [
      [20, 9.5, 3.2],
      [18, 9, 4.2],
    ],
    look: [
      [15, 4.5, 1.6],
      [13.5, 4, 1.6],
    ],
    bank: [0, 8 * DEG],
    turn: [2, 2.6],
    elevation: [5 * DEG, 5 * DEG],
    key: 0,
    env: 0.04,
    rim: 2.2,
    graze: 0,
    peak: 1,
  },
];

const passOf = (p: number): FlightPass =>
  PASSES.find((pass) => p <= pass.window[1]) ?? PASSES[PASSES.length - 1] ?? FIRST_PASS;

const flashOf = (p: number): number => {
  const s = progressIn(p, SWEEP[0], SWEEP[1]);
  return s < FLASH_SPLIT
    ? lerp(FLASH_FROM, FLASH_PEAK, easeInOutCubic(s / FLASH_SPLIT))
    : lerp(FLASH_PEAK, FLASH_REST, easeInOutCubic((s - FLASH_SPLIT) / (1 - FLASH_SPLIT)));
};

export const createFlightScene: SceneFactory = (kit) => {
  const camera = cameraScratch();
  const pin = placePin(pinScratch(), HERO_ROTATION, REVEAL_YAW, 1);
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
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      writeEnamel(0);
    },
    update: (frame) => {
      writeEnamel(frame.active && frame.progress < CUT_AT ? 1 : 0);
    },
    dispose: () => {},
    pose: (frame) => {
      const p = frame.progress;

      if (p < CUT_AT) {
        const pass = passOf(p);
        const [from, to] = pass.window;
        const local = progressIn(p, from, to);
        const light = smoothstep(from, from + FADE_IN, p) * (1 - smoothstep(to - FADE_OUT, to, p));
        const shape = Math.sin(Math.PI * local);
        const bank = lerp(pass.bank[0], pass.bank[1], local);
        const [eyeFrom, eyeTo] = pass.eye;
        const [lookFrom, lookTo] = pass.look;
        setVec(
          camera.eye,
          lerp(eyeFrom[0], eyeTo[0], local),
          lerp(eyeFrom[1], eyeTo[1], local),
          lerp(eyeFrom[2], eyeTo[2], local),
        );
        setVec(
          camera.look,
          lerp(lookFrom[0], lookTo[0], local),
          lerp(lookFrom[1], lookTo[1], local),
          lerp(lookFrom[2], lookTo[2], local),
        );
        setVec(camera.up, 0, Math.sin(bank), Math.cos(bank));
        camera.free = 1;
        camera.fov = isDesktop(frame.viewport) ? DESKTOP_FLIGHT_FOV : PHONE_FLIGHT_FOV;
        camera.dolly = 1;
        placePin(pin, HERO_ROTATION, REVEAL_YAW, 1);
        surface.roughness = FLIGHT_ROUGHNESS;

        return {
          camera,
          rect: FULL_RECT,
          pin,
          surface,
          models: ONLY_06,
          envIntensity: pass.env,
          envTurn: lerp(pass.turn[0], pass.turn[1], easeInOutCubic(local)),
          key: pass.key * shape,
          graze: pass.graze,
          grazeElevation: lerp(pass.elevation[0], pass.elevation[1], local),
          rim: pass.rim,
          stageLight: 0,
          stageOpacity: light * pass.peak,
        };
      }

      const settle = easeOutCubic(progressIn(p, SETTLE[0], SETTLE[1]));
      const rimUp = smoothstep(RIM_UP[0], RIM_UP[1], p);
      const flood = smoothstep(FLOOD[0], FLOOD[1], p);
      setVec(camera.up, 0, 1, 0);
      camera.free = 0;
      camera.fov = BASE_FOV;
      camera.dolly = lerp(REVEAL_DOLLY, 1, settle);
      placePin(pin, HERO_ROTATION, lerp(REVEAL_YAW, 0, settle), 1);
      surface.roughness = SURFACES.goldHero.roughness;

      return {
        camera,
        rect: isDesktop(frame.viewport) ? DESKTOP_END_RECT : PHONE_END_RECT,
        pin,
        surface,
        models: ONLY_06,
        envIntensity: lerp(REVEAL_ENV_FROM, 1, easeInOutCubic(progressIn(p, FLOOD[0], FLOOD[1]))),
        envTurn: flashOf(p),
        key: KEY_REST * flood,
        graze: 0,
        rim: rimUp * lerp(RIM_PEAK, RIM_REST, flood),
        stageLight: smoothstep(HALO[0], HALO[1], p),
        stageOpacity:
          smoothstep(OPEN[0], OPEN[1], p) * (1 - smoothstep(BLACKOUT[0], BLACKOUT[1], p)),
      };
    },
  };
};
