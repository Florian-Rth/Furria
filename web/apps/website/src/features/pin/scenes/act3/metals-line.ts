import { Group, Vector3 } from 'three';
import { DEG, smoothstep } from '../../engine/easing';
import type { SceneKit } from '../../engine/section-scene';
import type { Drips } from '../../stage/drips';
import { createDrips } from '../../stage/drips';
import type { PlatingBath, PlatingState, PlatingTone } from '../../stage/plating-bath';
import {
  COPPER_BATH,
  createHanger,
  createPlatingBath,
  GOLD_BATH,
  LIQUID_TOP,
  NICKEL_BATH,
} from '../../stage/plating-bath';
import type { CameraKey, Key } from './bath-handoff';
import { DETACH_MM, DRIP_TIP_Y, HERO_Y, keyedAt, LIFT_Y } from './bath-handoff';

export const LINE_STEP = 340;
export const NICKEL_WINDOW: readonly [number, number] = [0.21, 0.27];
export const GOLD_WINDOW: readonly [number, number] = [0.42, 0.47];

const SHOWN: readonly [number, number] = [0.11, 0.64];
const TONES: readonly PlatingTone[] = [COPPER_BATH, NICKEL_BATH, GOLD_BATH];

const HEIGHT_KEYS: readonly Key[] = [
  { at: 0.13, value: HERO_Y },
  { at: 0.17, value: LIFT_Y },
  { at: 0.19, value: LIFT_Y },
  { at: 0.205, value: 0 },
  { at: 0.27, value: 0 },
  { at: 0.3, value: LIFT_Y },
  { at: 0.39, value: LIFT_Y },
  { at: 0.41, value: 0 },
  { at: 0.485, value: 0 },
  { at: 0.515, value: LIFT_Y },
  { at: 0.53, value: LIFT_Y },
  { at: 0.61, value: HERO_Y },
  { at: 0.8, value: HERO_Y },
  { at: 0.88, value: 0 },
];

const TRAVEL_KEYS: readonly Key[] = [
  { at: 0.155, value: 0 },
  { at: 0.19, value: LINE_STEP },
  { at: 0.345, value: LINE_STEP },
  { at: 0.39, value: 2 * LINE_STEP },
];

const HANG_KEYS: readonly Key[] = [
  { at: 0.12, value: 0 },
  { at: 0.16, value: 1 },
  { at: 0.525, value: 1 },
  { at: 0.605, value: 0 },
];

const POWER_KEYS: readonly (readonly Key[])[] = [
  [{ at: 0, value: 0 }],
  [
    { at: 0.205, value: 0 },
    { at: 0.21, value: 1 },
    { at: 0.27, value: 1 },
    { at: 0.28, value: 0 },
  ],
  [
    { at: 0.415, value: 0 },
    { at: 0.42, value: 1 },
    { at: 0.48, value: 1 },
    { at: 0.49, value: 0 },
  ],
];

const DRIP_WINDOWS: readonly (readonly [number, number, number, number])[] = [
  [0, 0, 0, 0],
  [0.285, 0.3, 0.345, 0.37],
  [0.5, 0.515, 0.54, 0.56],
];

const CLARITY_KEYS: readonly Key[] = [
  { at: 0.205, value: 1 },
  { at: 0.24, value: 0.3 },
  { at: 0.265, value: 1 },
  { at: 0.41, value: 1 },
  { at: 0.45, value: 0.3 },
  { at: 0.475, value: 1 },
];

const WIDE = {
  centre: [-30, 14, 0],
  half: [250, 118, 60],
  azimuth: 30 * DEG,
  elevation: 15 * DEG,
} as const;
const MID = {
  centre: [-36, -2, 0],
  half: [66, 46, 32],
  azimuth: 20 * DEG,
  elevation: 8 * DEG,
} as const;
const CLOSE = {
  centre: [-2, 6, 2],
  half: [14, 22, 6],
  azimuth: 10 * DEG,
  elevation: 4 * DEG,
} as const;
const DRIP = {
  centre: [0, LIFT_Y - 6, 0],
  half: [22, 36, 16],
  azimuth: 10 * DEG,
  elevation: 4 * DEG,
} as const;

export const LINE_CAMERA_KEYS: readonly CameraKey[] = [
  {
    at: 0.14,
    centre: [0, HERO_Y - 20, 0],
    half: [40, 60, 25],
    azimuth: 14 * DEG,
    elevation: 6 * DEG,
  },
  { at: 0.165, ...WIDE },
  { at: 0.185, ...WIDE },
  { at: 0.205, ...MID },
  { at: 0.24, ...CLOSE },
  { at: 0.27, ...MID },
  { at: 0.3, ...DRIP },
  { at: 0.34, ...DRIP },
  { at: 0.36, ...WIDE },
  { at: 0.385, ...WIDE },
  { at: 0.41, ...MID },
  { at: 0.45, ...CLOSE },
  { at: 0.48, ...MID },
  { at: 0.515, ...DRIP },
  { at: 0.53, ...DRIP },
];

export const lineHeightOf = (p: number): number => keyedAt(HEIGHT_KEYS, p);
export const lineHangOf = (p: number): number => keyedAt(HANG_KEYS, p);

export interface MetalsLine {
  group: Group;
  update: (p: number, time: number, viewHeight: number, desktop: boolean) => void;
  hide: () => void;
  dispose: () => void;
}

interface LineBath {
  bath: PlatingBath;
  drips: Drips;
  state: PlatingState;
}

export const createMetalsLine = (kit: SceneKit): MetalsLine => {
  const group = new Group();
  group.name = 'metals-line';
  group.visible = false;
  const baths: LineBath[] = TONES.map((tone, index) => {
    const bath = createPlatingBath(kit.rig.shared, kit.rig.clip, kit.rig.root.matrixWorld, tone);
    bath.prepare(kit.rig.metal(), kit.rig.outline());
    const drips = createDrips(36, 41 + index);
    drips.uniforms.uColor.value.copy(tone.glow);
    group.add(bath.group, drips.points);
    return {
      bath,
      drips,
      state: {
        time: 0,
        power: 0,
        stream: 0,
        bubbles: 0.3,
        speed: 0.2,
        plateGlow: 0.3,
        viewHeight: 1,
        clarity: 1,
      },
    };
  });
  const hanger = createHanger(kit.rig.shared, kit.rig.clip);
  group.add(hanger.group);
  const pinAt = new Vector3();
  let warmed = false;

  return {
    group,
    update: (p, time, viewHeight, desktop) => {
      const shown = p > SHOWN[0] && p < SHOWN[1];
      group.visible = shown;
      if (!shown) {
        return;
      }
      if (!warmed) {
        warmed = true;
        kit.warmUp();
      }
      const travel = keyedAt(TRAVEL_KEYS, p);
      const height = keyedAt(HEIGHT_KEYS, p);
      baths.forEach(({ bath, drips, state }, index) => {
        bath.group.position.x = index * LINE_STEP - travel;
        if (bath.prepare(kit.rig.metal(), kit.rig.outline())) {
          kit.warmUp();
        }
        const power = keyedAt(POWER_KEYS[index] ?? [], p);
        state.time = time;
        state.viewHeight = viewHeight;
        state.power = power;
        state.clarity = keyedAt(CLARITY_KEYS, p);
        state.plateGlow = 0.12 + power;
        state.stream = power;
        state.bubbles = 0.3 + 0.7 * power;
        bath.update(state, kit.camera, desktop);
        const window = DRIP_WINDOWS[index] ?? [0, 0, 0, 0];
        const dripping =
          smoothstep(window[0], window[1], p) * (1 - smoothstep(window[2], window[3], p));
        drips.points.visible = dripping > 0.002;
        drips.uniforms.uAmount.value = dripping;
        drips.uniforms.uTime.value = time;
        drips.uniforms.uTip.value.set(0, height + DRIP_TIP_Y, 0);
        drips.uniforms.uFall.value = Math.max(height + DRIP_TIP_Y - LIQUID_TOP, 4);
        drips.uniforms.uViewHeight.value = viewHeight;
      });
      pinAt.set(0, height, 0);
      hanger.place(pinAt, DETACH_MM * (1 - keyedAt(HANG_KEYS, p)));
    },
    hide: () => {
      group.visible = false;
    },
    dispose: () => {
      for (const { bath, drips } of baths) {
        bath.dispose();
        drips.dispose();
      }
      hanger.dispose();
      group.removeFromParent();
    },
  };
};
