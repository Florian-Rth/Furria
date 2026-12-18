import { Color, Vector3 } from 'three';
import { DEG, easeInOutSine, lerp, progressIn, smoothstep } from '../../engine/easing';
import { isDesktop, modelWeights } from '../../engine/pose';
import { cameraScratch, pinScratch, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { PlatingState } from '../../stage/plating-bath';
import { COPPER_BATH, createHanger, createPlatingBath } from '../../stage/plating-bath';
import { SURFACES } from '../../stage/surfaces';
import type { CameraKey, Key } from './bath-handoff';
import {
  APPARATUS_KEY,
  HANG_DOWN,
  keyedAt,
  LIFT_Y,
  swayOf,
  WAIT_LIGHT,
  waitRectOf,
  writeKeyedCamera,
} from './bath-handoff';
import { createRevealSpec, writeReveal } from './metal-reveal';

const ONLY_06 = modelWeights(['06']);
const BATH_YAW = 30 * DEG;
const COAT_YAW = -10 * DEG;
const TO_PIN: readonly [number, number] = [0.28, 0.4];
const COAT: readonly [number, number] = [0.36, 0.57];
const TO_WAIT: readonly [number, number] = [0.6, 0.95];
const SPRAY_BAND = new Color(0.16, 0.18, 0.22);
const COAT_RIM = new Color(0.55, 0.66, 0.85);

const CAMERA_KEYS: readonly CameraKey[] = [
  { at: 0, centre: [-66, 22, 0], half: [150, 98, 56], azimuth: 48 * DEG, elevation: 17 * DEG },
  { at: 0.28, centre: [-64, 18, 0], half: [128, 88, 50], azimuth: 32 * DEG, elevation: 12 * DEG },
  { at: 0.4, centre: [0, LIFT_Y, 0], half: [15, 24, 6], azimuth: 4 * DEG, elevation: 3 * DEG },
  { at: 0.6, centre: [0, LIFT_Y, 0], half: [15, 24, 6], azimuth: 4 * DEG, elevation: 3 * DEG },
  { at: 0.95, ...APPARATUS_KEY },
];

const HEIGHT_KEYS: readonly Key[] = [
  { at: 0.64, value: LIFT_Y },
  { at: 0.93, value: 0 },
];

export const createBathScene: SceneFactory = (kit) => {
  const bath = createPlatingBath(
    kit.rig.shared,
    kit.rig.clip,
    kit.rig.root.matrixWorld,
    COPPER_BATH,
  );
  const hanger = createHanger(kit.rig.shared, kit.rig.clip);
  bath.prepare(kit.rig.metal(), kit.rig.outline());
  bath.group.visible = false;
  hanger.group.visible = false;
  kit.scene.add(bath.group, hanger.group);
  kit.warmUp();
  const camera = cameraScratch();
  const pin = pinScratch();
  const pinAt = new Vector3();
  const spec = createRevealSpec(SURFACES.printedGrey);
  spec.from = SURFACES.printedGrey;
  spec.to = SURFACES.graphite;
  spec.edgeBias = 0;
  spec.noise = 0.12;
  spec.frequency = 1.1;
  spec.band = SPRAY_BAND;
  spec.bandWidth = 0.05;
  spec.soft = 0.09;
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

  const coatOf = (p: number): number => progressIn(p, COAT[0], COAT[1]);

  const yawOf = (p: number): number => {
    const turn = easeInOutSine(progressIn(p, TO_PIN[0], COAT[1]));
    const settle = easeInOutSine(progressIn(p, TO_WAIT[0], TO_WAIT[1]));
    return lerp(lerp(BATH_YAW, COAT_YAW, turn), HANG_DOWN[1], settle);
  };

  const writeSurface = (p: number): void => {
    const surface = kit.rig.surface;
    const coat = coatOf(p);
    spec.progress = coat;
    writeReveal(surface, spec);
    surface.uniforms.uRimAmount.value = 0.3 * Math.sin(Math.PI * coat);
    surface.uniforms.uRimColor.value.copy(COAT_RIM);
  };

  return {
    id: 'bath',
    requires: ['06'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      bath.group.visible = false;
      hanger.group.visible = false;
    },
    dispose: () => {
      bath.group.removeFromParent();
      hanger.group.removeFromParent();
      bath.dispose();
      hanger.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      bath.group.visible = frame.active;
      hanger.group.visible = frame.active;
      if (!frame.active) {
        return;
      }
      if (bath.prepare(kit.rig.metal(), kit.rig.outline())) {
        kit.warmUp();
      }
      writeSurface(p);
      state.time = frame.ambient ? frame.time : state.time;
      state.viewHeight = frame.viewport.height * kit.pixelRatio();
      bath.update(state, kit.camera, isDesktop(frame.viewport));
      pinAt.set(0, keyedAt(HEIGHT_KEYS, p), 0);
      hanger.place(pinAt, 0);
    },
    pose: (frame) => {
      const p = frame.progress;
      writeKeyedCamera(camera, CAMERA_KEYS, p);
      setVec(pin.position, 0, keyedAt(HEIGHT_KEYS, p), 0);
      setVec(
        pin.rotation,
        HANG_DOWN[0],
        yawOf(p) + swayOf(frame.ambient, frame.time),
        HANG_DOWN[2],
      );
      setVec(pin.spin, 0, 0, 0);
      pin.scale = 1;
      const waiting = easeInOutSine(progressIn(p, TO_WAIT[0], TO_WAIT[1]));
      const coat = Math.sin(Math.PI * coatOf(p));
      const lit = smoothstep(0.01, 0.14, p);
      return {
        camera,
        pin,
        rect: waitRectOf(frame.viewport),
        surface: SURFACES.printedGrey,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: ONLY_06,
        envIntensity: lerp(lerp(0.2, 0.7, lit) + 0.1 * coat, WAIT_LIGHT.envIntensity, waiting),
        envTurn: lerp(-1.1, WAIT_LIGHT.envTurn, easeInOutSine(p)),
        key: lerp(lerp(0.5, 1, lit) + 0.15 * coat, WAIT_LIGHT.key, waiting),
        rim: lerp(1.4 + 0.4 * coat, WAIT_LIGHT.rim, waiting),
        stageLight: lerp(lerp(0.25, 0.7, lit), WAIT_LIGHT.stageLight, waiting),
        stageOpacity: smoothstep(0, 0.035, p),
        shimmer: lerp(lerp(1, 0.4, smoothstep(0.3, 0.4, p)), WAIT_LIGHT.shimmer, waiting),
      };
    },
  };
};
