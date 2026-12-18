import { Color, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { fitCamera, HERO_ROTATION, isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import { lerpRect, rectScratch } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { ParticleSystem } from '../../stage/particles';
import { createFreeParticles, createGlintParticles } from '../../stage/particles';
import { surfaceSamplesOf } from '../../stage/surface-samples';

const IDLE_YAW = 6 * DEG;
const IDLE_PERIOD = 9;
const READY_ENV = 0;
const READY_TURN = -0.4;
const DRIFT = 0.5;
const ARRIVE_SECONDS = 1.5;
const DARKEN: readonly [number, number] = [0.4, 0.62];
const PHONE_HERO_RECT: StageRect = { x: 0, y: 0.02, width: 1, height: 0.64 };
const FULL_RECT: StageRect = { x: 0, y: 0, width: 1, height: 1 };
const ONLY_06 = modelWeights(['06']);
const READY_AT = 0.35;
const LEAVE: readonly [number, number] = [0.355, 0.45];
const DUST_COUNT = 170;
const DUST_SEED = 271;
const DUST_COLOR = new Color(1, 0.72, 0.32);
const DUST_SIZE = 0.7;
const DUST_LEVEL = 0.6;
const DUST_SPREAD = new Vector3(90, 130, 70);
const DUST_IN: readonly [number, number] = [0.6, 3.2];
const GLINT_COUNT = 220;
const GLINT_SEED = 41;
const GLINT_COLOR = new Color(1.5, 1.2, 0.78);
const GLINT_SIZE = 1.1;
const GLINT_WIDTH_MM = 2.2;
const GLINT_TRAVEL_MM = 3.5;
const GLINT_PERIOD = 5.5;
const GLINT_SHARE = 0.36;
const GLINT_LEVEL = 1;
const GLINT_FIRST = 3.5;
const GLINT_SPOTS_MM: readonly number[] = [12, -13, 17, -2, 7, -17];

export const createOpeningScene: SceneFactory = (kit) => {
  const phoneRect = rectScratch();
  const dust: ParticleSystem = createFreeParticles('dust', DUST_COUNT, DUST_SEED);
  dust.uniforms.uColor.value.copy(DUST_COLOR);
  dust.uniforms.uSize.value = DUST_SIZE;
  dust.uniforms.uSpread.value.copy(DUST_SPREAD);
  dust.points.visible = false;
  kit.scene.add(dust.points);
  let glints: ParticleSystem | null = null;
  let stillTime = 0;
  const centre = new Vector3();
  const light = new Vector3();
  const right = new Vector3();
  const up = new Vector3();

  const ensureGlints = (): ParticleSystem | null => {
    if (glints !== null) {
      return glints;
    }
    const metal = kit.rig.metal();
    if (metal === null) {
      return null;
    }
    const system = createGlintParticles(surfaceSamplesOf(metal, GLINT_COUNT), GLINT_SEED);
    system.uniforms.uColor.value.copy(GLINT_COLOR);
    system.uniforms.uSize.value = GLINT_SIZE;
    system.uniforms.uSweepWidth.value = GLINT_WIDTH_MM;
    system.points.visible = false;
    kit.scene.add(system.points);
    glints = system;
    kit.warmUp();
    return system;
  };

  const hide = (): void => {
    dust.points.visible = false;
    if (glints !== null) {
      glints.points.visible = false;
    }
  };

  const writeGlints = (system: ParticleSystem, seconds: number, level: number): void => {
    const since = seconds - GLINT_FIRST;
    const cycle = Math.floor(since / GLINT_PERIOD);
    const local = progressIn(since - cycle * GLINT_PERIOD, 0, GLINT_PERIOD * GLINT_SHARE);
    const spot =
      GLINT_SPOTS_MM[
        ((cycle % GLINT_SPOTS_MM.length) + GLINT_SPOTS_MM.length) % GLINT_SPOTS_MM.length
      ] ?? 0;
    const amount = since > 0 ? Math.sin(Math.PI * local) * level : 0;
    const { uniforms } = system;
    uniforms.uSweepPos.value = spot + lerp(-GLINT_TRAVEL_MM, GLINT_TRAVEL_MM, easeInOutSine(local));
    uniforms.uOpacity.value = GLINT_LEVEL * amount;
    uniforms.uTime.value = 0;
    uniforms.uViewHeight.value = kit.renderer()?.domElement.height ?? 1000;
    uniforms.uPinMatrix.value.copy(kit.rig.root.matrixWorld);
    const cam = kit.camera;
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    up.setFromMatrixColumn(cam.matrixWorld, 1);
    light.copy(cam.position).sub(centre).normalize().multiplyScalar(0.8);
    light.addScaledVector(up, 0.5).addScaledVector(right, -0.3).normalize();
    uniforms.uLight.value.copy(light);
    system.points.visible = amount > 0.002;
  };

  return {
    id: 'opening',
    edges: CUT_EDGES,
    requires: ['06', '08', '07'],
    enter: () => {},
    exit: hide,
    update: (frame) => {
      const seconds = kit.revealSeconds();
      const leave = 1 - smoothstep(LEAVE[0], LEAVE[1], frame.progress);
      const ready = frame.progress >= READY_AT - 0.001 ? leave : 0;
      if (!frame.active || seconds < 0 || ready <= 0.002) {
        hide();
        return;
      }
      stillTime = frame.ambient ? frame.time : stillTime;
      centre.setFromMatrixPosition(kit.rig.root.matrixWorld);
      const viewHeight = kit.renderer()?.domElement.height ?? 1000;
      const { uniforms } = dust;
      uniforms.uTime.value = stillTime;
      uniforms.uViewHeight.value = viewHeight;
      uniforms.uCentre.value.copy(centre);
      uniforms.uOpacity.value = DUST_LEVEL * smoothstep(DUST_IN[0], DUST_IN[1], seconds) * ready;
      dust.points.visible = uniforms.uOpacity.value > 0.002;
      const system = frame.ambient ? ensureGlints() : null;
      if (system !== null) {
        writeGlints(system, seconds, ready);
      } else if (glints !== null) {
        glints.points.visible = false;
      }
    },
    dispose: () => {
      dust.points.removeFromParent();
      dust.dispose();
      glints?.points.removeFromParent();
      glints?.dispose();
    },
    pose: (frame) => {
      const seconds = kit.revealSeconds();
      const arrive = seconds >= 0 ? smoothstep(0, ARRIVE_SECONDS, seconds) : 0;
      const wave = Math.sin((frame.time * 2 * Math.PI) / IDLE_PERIOD);
      const rect = isDesktop(frame.viewport)
        ? stageRectOf(kit.section.copyLayout, frame.viewport)
        : lerpRect(
            phoneRect,
            PHONE_HERO_RECT,
            FULL_RECT,
            easeInOutCubic(smoothstep(0.8, 1, frame.progress)),
          );

      return {
        camera: fitCamera({}),
        rect,
        pin: {
          position: [0, 0, 0],
          rotation: HERO_ROTATION,
          spin: [0, frame.ambient ? IDLE_YAW * wave : 0, 0],
          scale: 1,
        },
        envIntensity: READY_ENV * arrive,
        envTurn: READY_TURN + (frame.ambient ? DRIFT * wave : 0),
        key: 0,
        rim: 0,
        graze: 0,
        stageLight: 0,
        stageOpacity: 1 - smoothstep(DARKEN[0], DARKEN[1], frame.progress),
        models: ONLY_06,
        explode: { amount: 0, knoll: 0, tease: 0 },
        enamel: { fill: 1, opacity: 1, lift: 0 },
      };
    },
  };
};
