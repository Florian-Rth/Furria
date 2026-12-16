import {
  DEG,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { fitCamera, HERO_ROTATION, isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import { lerpRect, rectScratch } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';

const IDLE_YAW = 10 * DEG;
const IDLE_PERIOD = 9;
const TEASE_WINDOW: readonly [number, number] = [0.35, 0.8];
const TEASE_PARTS_MM = 0.45;
const SWEEP_FROM = -0.9;
const SWEEP_TO = 0.4;
const DOLLY_FROM = 1.05;
const DIVE_DOLLY = 0.9;
const PHONE_HERO_RECT: StageRect = { x: 0, y: 0.02, width: 1, height: 0.64 };
const FULL_RECT: StageRect = { x: 0, y: 0, width: 1, height: 1 };
const ONLY_06 = modelWeights(['06']);
const ONLY_07 = modelWeights(['07']);

export const createOpeningScene: SceneFactory = (kit) => {
  const phoneRect = rectScratch();

  return {
    id: 'opening',
    requires: ['06', '08', '07'],
    enter: () => {},
    exit: () => {},
    update: () => {},
    dispose: () => {},
    pose: (frame) => {
      const seconds = kit.revealSeconds();
      const revealing = seconds >= 0;
      const t = revealing ? seconds : 0;
      const envRise = revealing ? smoothstep(0, 1.2, t) : 0;
      const sweep = easeInOutCubic(progressIn(t, 1.2, 2.8));
      const keyRise = smoothstep(2.1, 3.2, t);
      const stageLight = revealing ? smoothstep(1.2, 2.8, t) : 0;
      const dolly = lerp(DOLLY_FROM, 1, easeOutCubic(progressIn(t, 0, 3.2)));
      const dive = lerp(1, DIVE_DOLLY, smoothstep(0.82, 1, frame.progress));
      const yaw = frame.ambient ? IDLE_YAW * Math.sin((frame.time * 2 * Math.PI) / IDLE_PERIOD) : 0;
      const q = progressIn(frame.progress, TEASE_WINDOW[0], TEASE_WINDOW[1]);
      const partsReady = kit.rig.parts() !== null;
      const teasing = partsReady && q > 0 && q < 1;
      const breath = teasing ? Math.sin(Math.PI * q) ** 2 : 0;
      const rect = isDesktop(frame.viewport)
        ? stageRectOf(kit.section.copyLayout, frame.viewport)
        : lerpRect(
            phoneRect,
            PHONE_HERO_RECT,
            FULL_RECT,
            easeInOutCubic(smoothstep(0.8, 1, frame.progress)),
          );

      return {
        camera: fitCamera({ dolly: dolly * dive }),
        rect,
        pin: {
          position: [0, 0, 0],
          rotation: HERO_ROTATION,
          spin: [0, yaw, 0],
          scale: 1,
        },
        envIntensity: envRise,
        envTurn: lerp(SWEEP_FROM, SWEEP_TO, sweep),
        key: 1.2 * keyRise,
        rim: revealing ? lerp(2.6, 1.6, sweep) : 0,
        stageLight,
        models: teasing ? ONLY_07 : ONLY_06,
        explode: { amount: 0, knoll: 0, tease: TEASE_PARTS_MM * breath },
        enamel: { fill: 1, opacity: 1, lift: 0 },
      };
    },
  };
};
