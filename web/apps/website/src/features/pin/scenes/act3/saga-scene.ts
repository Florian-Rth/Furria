import { Color, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import { HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import {
  cameraScratch,
  lerpRect,
  pinScratch,
  rectScratch,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import { createDrips } from '../../stage/drips';
import type { PlatingState } from '../../stage/plating-bath';
import { COPPER_BATH, createHanger, createPlatingBath, LIQUID_TOP } from '../../stage/plating-bath';
import { SURFACES } from '../../stage/surfaces';
import type { CameraKey, Key } from './bath-handoff';
import {
  APPARATUS_KEY,
  COPPER_CRYSTAL,
  COPPER_TINT,
  DETACH_MM,
  DRIP_TIP_Y,
  HANG_DOWN,
  HERO_Y,
  keyedAt,
  LIFT_Y,
  METALS_ENTRY_LIGHT,
  METALS_ENV_START,
  metalsRectOf,
  swayOf,
  WAIT_LIGHT,
  waitRectOf,
  writeKeyedCamera,
  writeMetalsCamera,
} from './bath-handoff';
import {
  createRevealSpec,
  createSweepSpec,
  sweepPositionOf,
  writeReveal,
  writeSweep,
} from './metal-reveal';

export const SAGA_POWER_FULL = 0.5;

const ONLY_06 = modelWeights(['06']);
const GROWTH: readonly [number, number] = [0.12, 0.42];
const HERO: readonly [number, number] = [0.72, 0.97];
const LIFT_SWEEP_WINDOW: readonly [number, number] = [0.74, 0.95];
const COPPER_HOT = new Color(2.8, 1.05, 0.3);
const COPPER_RIM = new Color(1, 0.52, 0.26);
const LIFT_SWEEP = new Color(1.5, 0.95, 0.66);
const POWER_LIGHT = {
  envIntensity: 0.8,
  key: 1.2,
  rim: 1.8,
  stageLight: 0.85,
  plateGlow: 1.3,
} as const;
const MACRO: CameraKey = {
  at: 0.17,
  centre: [-1, 13, 3],
  half: [6.5, 6.5, 3],
  azimuth: 18 * DEG,
  elevation: 7 * DEG,
};
const MID = {
  centre: [-36, -4, 0],
  half: [66, 46, 32],
  azimuth: 20 * DEG,
  elevation: 8 * DEG,
} as const;
const DRIP = {
  centre: [0, LIFT_Y - 6, 0],
  half: [22, 36, 16],
  azimuth: 10 * DEG,
  elevation: 4 * DEG,
} as const;

const CAMERA_KEYS: readonly CameraKey[] = [
  { at: 0, ...APPARATUS_KEY },
  { at: 0.08, ...APPARATUS_KEY },
  MACRO,
  { at: 0.36, centre: [-1, 5, 3], half: [8, 8, 3], azimuth: 2 * DEG, elevation: 2 * DEG },
  { at: 0.47, ...MID },
  { at: 0.52, ...MID },
  { at: 0.63, ...DRIP },
  { at: 0.72, ...DRIP },
];

const HEIGHT_KEYS: readonly Key[] = [
  { at: 0.52, value: 0 },
  { at: 0.64, value: LIFT_Y },
  { at: HERO[0], value: LIFT_Y },
  { at: HERO[1], value: HERO_Y },
];

const CLARITY_KEYS: readonly Key[] = [
  { at: 0.08, value: 1 },
  { at: 0.17, value: 0.2 },
  { at: 0.38, value: 0.2 },
  { at: 0.47, value: 0.85 },
];

const POWER_KEYS: readonly Key[] = [
  { at: 0, value: 0 },
  { at: 0.025, value: 1 },
  { at: SAGA_POWER_FULL, value: 1 },
  { at: 0.57, value: 0 },
];

export const createSagaScene: SceneFactory = (kit) => {
  const bath = createPlatingBath(
    kit.rig.shared,
    kit.rig.clip,
    kit.rig.root.matrixWorld,
    COPPER_BATH,
  );
  const hanger = createHanger(kit.rig.shared, kit.rig.clip);
  const drips = createDrips(36, 29);
  drips.uniforms.uColor.value.copy(COPPER_BATH.glow);
  bath.prepare(kit.rig.metal(), kit.rig.outline());
  bath.group.visible = false;
  hanger.group.visible = false;
  drips.points.visible = false;
  kit.scene.add(bath.group, hanger.group, drips.points);
  kit.warmUp();
  const spec = createRevealSpec(SURFACES.graphite);
  spec.from = COPPER_CRYSTAL;
  spec.to = SURFACES.graphite;
  spec.edgeBias = 0.55;
  spec.noise = 0.55;
  spec.frequency = 2.4;
  spec.band = COPPER_HOT;
  spec.bandWidth = 0.04;
  const sweep = createSweepSpec();
  sweep.width = 5;
  sweep.color = LIFT_SWEEP;
  const camera = cameraScratch();
  const entry = cameraScratch();
  const pin = pinScratch();
  const rect = rectScratch();
  const pinAt = new Vector3();
  const state: PlatingState = {
    time: 0,
    power: 0,
    stream: 0,
    bubbles: WAIT_LIGHT.bubbles,
    speed: 0.13,
    plateGlow: WAIT_LIGHT.plateGlow,
    viewHeight: 1,
    clarity: 1,
  };

  const growthOf = (p: number): number => easeInOutSine(progressIn(p, GROWTH[0], GROWTH[1]));
  const heroOf = (p: number): number => easeInOutCubic(progressIn(p, HERO[0], HERO[1]));
  const liftGlowOf = (p: number): number =>
    Math.sin(Math.PI * progressIn(p, LIFT_SWEEP_WINDOW[0], LIFT_SWEEP_WINDOW[1]));

  const writeSurface = (p: number): void => {
    const surface = kit.rig.surface;
    const growth = growthOf(p);
    spec.progress = 1 - growth;
    writeReveal(surface, spec);
    const hero = heroOf(p);
    const glow = 0.5 * Math.sin(Math.PI * Math.min(1, growth * 1.15)) + 0.2 * growth;
    surface.uniforms.uRimAmount.value = glow * (1 - hero);
    surface.uniforms.uRimColor.value.copy(COPPER_RIM);
    const sweepQ = easeInOutSine(progressIn(p, LIFT_SWEEP_WINDOW[0], LIFT_SWEEP_WINDOW[1]));
    sweep.position = sweepPositionOf(lerp(-0.1, 1.1, sweepQ));
    sweep.amount = 1.1 * liftGlowOf(p);
    writeSweep(surface, sweep);
    const tint = kit.rig.shared.uEnvTint.value;
    tint.set(
      lerp(tint.x, COPPER_TINT[0], hero),
      lerp(tint.y, COPPER_TINT[1], hero),
      lerp(tint.z, COPPER_TINT[2], hero),
    );
  };

  return {
    id: 'saga',
    requires: ['06'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      bath.group.visible = false;
      hanger.group.visible = false;
      drips.points.visible = false;
    },
    dispose: () => {
      bath.group.removeFromParent();
      hanger.group.removeFromParent();
      drips.points.removeFromParent();
      bath.dispose();
      hanger.dispose();
      drips.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      bath.group.visible = frame.active;
      hanger.group.visible = frame.active;
      if (!frame.active) {
        drips.points.visible = false;
        return;
      }
      if (bath.prepare(kit.rig.metal(), kit.rig.outline())) {
        kit.warmUp();
      }
      writeSurface(p);
      const power = keyedAt(POWER_KEYS, p);
      const on = smoothstep(0, 0.025, p);
      state.time = frame.ambient ? frame.time : state.time;
      state.viewHeight = frame.viewport.height * kit.pixelRatio();
      state.power = power;
      state.clarity = keyedAt(CLARITY_KEYS, p);
      state.plateGlow = lerp(WAIT_LIGHT.plateGlow, POWER_LIGHT.plateGlow * power, on);
      state.stream = smoothstep(0.01, 0.06, p) * power;
      state.speed = lerp(0.13, 0.21, on);
      state.bubbles = lerp(WAIT_LIGHT.bubbles, power, on);
      bath.update(state, kit.camera, isDesktop(frame.viewport));
      const height = keyedAt(HEIGHT_KEYS, p);
      pinAt.set(0, height, 0);
      hanger.place(pinAt, DETACH_MM * heroOf(p));
      const dripping = smoothstep(0.6, 0.64, p) * (1 - smoothstep(0.78, 0.86, p));
      drips.points.visible = dripping > 0.002;
      drips.uniforms.uAmount.value = dripping;
      drips.uniforms.uTime.value = state.time;
      drips.uniforms.uTip.value.set(0, height + DRIP_TIP_Y, 0);
      drips.uniforms.uFall.value = Math.max(height + DRIP_TIP_Y - LIQUID_TOP, 4);
      drips.uniforms.uViewHeight.value = state.viewHeight;
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      const on = smoothstep(0, 0.025, p);
      const power = keyedAt(POWER_KEYS, p);
      const hero = heroOf(p);
      writeKeyedCamera(camera, CAMERA_KEYS, p);
      writeMetalsCamera(entry, 0, desktop);
      camera.box = 1 - hero;
      camera.azimuth = lerp(camera.azimuth, entry.azimuth, hero);
      camera.elevation = lerp(camera.elevation, entry.elevation, hero);
      camera.dolly = lerp(1, entry.dolly, hero);
      const sway = swayOf(frame.ambient, frame.time) * (1 - hero);
      setVec(pin.position, 0, keyedAt(HEIGHT_KEYS, p), 0);
      setVec(
        pin.rotation,
        lerp(HANG_DOWN[0], HERO_ROTATION[0], hero),
        lerp(HANG_DOWN[1], HERO_ROTATION[1], hero) + sway,
        lerp(HANG_DOWN[2], HERO_ROTATION[2], hero),
      );
      setVec(pin.spin, 0, 0, 0);
      pin.scale = 1;
      lerpRect(rect, waitRectOf(frame.viewport), metalsRectOf(frame.viewport), hero);
      const grown = growthOf(p);
      const liftGlow = liftGlowOf(p);
      const lit = (from: number, to: number, entryValue: number): number =>
        lerp(lerp(from, to, on * power) + 0.15 * Math.sin(Math.PI * grown), entryValue, hero);
      return {
        camera,
        pin,
        rect,
        surface: SURFACES.graphite,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: ONLY_06,
        envIntensity: lit(
          WAIT_LIGHT.envIntensity,
          POWER_LIGHT.envIntensity,
          METALS_ENTRY_LIGHT.envIntensity,
        ),
        envTurn: lerp(
          lerp(WAIT_LIGHT.envTurn, 1.1, easeInOutSine(progressIn(p, 0, SAGA_POWER_FULL))),
          METALS_ENV_START,
          hero,
        ),
        key: lit(WAIT_LIGHT.key, POWER_LIGHT.key, METALS_ENTRY_LIGHT.key) + 0.25 * liftGlow,
        rim: lit(WAIT_LIGHT.rim, POWER_LIGHT.rim, METALS_ENTRY_LIGHT.rim) + 0.9 * liftGlow,
        stageLight: lerp(
          lerp(WAIT_LIGHT.stageLight, POWER_LIGHT.stageLight, on * power),
          METALS_ENTRY_LIGHT.stageLight,
          hero,
        ),
        stageOpacity: 1,
        shimmer: lerp(WAIT_LIGHT.shimmer, 1, on) * (1 - hero),
      };
    },
  };
};
