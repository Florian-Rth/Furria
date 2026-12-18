import { Color } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import {
  cameraScratch,
  lerpRect,
  pinScratch,
  rectScratch,
  resetCamera,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { SURFACES } from '../../stage/surfaces';
import { handoffRectOf } from './act45-handoff';

const ONLY_06 = modelWeights(['06']);
const ARRIVE: readonly [number, number] = [0, 0.75];
const SWEEP: readonly [number, number] = [0.24, 0.64];
const DIM: readonly [number, number] = [0.02, 0.26];
const LIFT: readonly [number, number] = [0.52, 0.9];
const DIM_ENV = 0.3;
const DIM_KEY = 0.45;
const PEAK_RIM = 3.4;
const LIT_ENV = 0.95;
const LIT_KEY = 1.15;
const LIT_RIM = 2.2;
const START_DOLLY = 1.35;
const PHONE_END_DOLLY = 1.06;
const DESKTOP_END_DOLLY = 1.05;
const START_ELEVATION = 10 * DEG;
const END_ELEVATION = 3 * DEG;
const START_AZIMUTH = 0;
const END_AZIMUTH = -14 * DEG;
const SPIN = 12 * DEG;
const SWEEP_FROM_MM = -34;
const SWEEP_TO_MM = 34;
const SWEEP_WIDTH_MM = 7;
const SWEEP_AMOUNT = 0.75;
const SWEEP_COLOR = new Color(1, 0.84, 0.58);
const PHONE_FINALE_RECT: StageRect = { x: 0.02, y: 0.07, width: 0.96, height: 0.56 };
const DESKTOP_FINALE_RECT: StageRect = { x: 0.14, y: 0.02, width: 0.72, height: 0.66 };

export const createSpecsScene: SceneFactory = (kit) => {
  const camera = cameraScratch();
  const pin = pinScratch();
  const rect = rectScratch();

  return {
    id: 'specs',
    requires: ['06'],
    enter: () => {},
    exit: () => {},
    dispose: () => {},
    update: (frame) => {
      if (!frame.active) {
        return;
      }
      const sweep = progressIn(frame.progress, SWEEP[0], SWEEP[1]);
      const { uniforms } = kit.rig.surface;
      uniforms.uSweepDir.value.set(1, 0, 0);
      uniforms.uSweepPos.value = lerp(SWEEP_FROM_MM, SWEEP_TO_MM, easeInOutSine(sweep));
      uniforms.uSweepWidth.value = SWEEP_WIDTH_MM;
      uniforms.uSweepAmount.value = SWEEP_AMOUNT * Math.sin(Math.PI * sweep);
      uniforms.uSweepColor.value.copy(SWEEP_COLOR);
    },
    pose: (frame) => {
      const p = frame.progress;
      const { viewport } = frame;
      const desktop = isDesktop(viewport);
      const arrive = easeInOutCubic(progressIn(p, ARRIVE[0], ARRIVE[1]));
      const drift = easeInOutSine(p);
      const dim = smoothstep(DIM[0], DIM[1], p);
      const lift = smoothstep(LIFT[0], LIFT[1], p);
      resetCamera(camera);
      camera.dolly = lerp(START_DOLLY, desktop ? DESKTOP_END_DOLLY : PHONE_END_DOLLY, arrive);
      camera.elevation = lerp(START_ELEVATION, END_ELEVATION, arrive);
      camera.azimuth = lerp(START_AZIMUTH, END_AZIMUTH, drift);
      setVec(pin.position, 0, 0, 0);
      setVec(pin.rotation, HERO_ROTATION[0], HERO_ROTATION[1], HERO_ROTATION[2]);
      setVec(pin.spin, 0, SPIN * drift, 0);
      pin.scale = 1;
      lerpRect(
        rect,
        handoffRectOf(viewport),
        desktop ? DESKTOP_FINALE_RECT : PHONE_FINALE_RECT,
        arrive,
      );
      return {
        camera,
        pin,
        rect,
        surface: SURFACES.goldHero,
        models: ONLY_06,
        enamel: { fill: 1, opacity: 1, lift: 0 },
        envTurn: lerp(0.6, 1.3, drift),
        envIntensity: lerp(lerp(1, DIM_ENV, dim), LIT_ENV, lift),
        key: lerp(lerp(1.2, DIM_KEY, dim), LIT_KEY, lift),
        rim: lerp(lerp(2.2, PEAK_RIM, dim), LIT_RIM, lift),
        stageOpacity: 1,
      };
    },
  };
};
