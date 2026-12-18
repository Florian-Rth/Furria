import type { Vec3 } from '../engine/vec';
import type { PinPartLabelId } from '../pin-content';
import type { PinPartGroup } from '../pin-schemas';

export interface PartInput {
  name: string;
  group: PinPartGroup;
  centre: Vec3;
}

export interface PartPlan {
  name: string;
  group: PinPartGroup;
  direction: Vec3;
  distance: number;
  t0: number;
  t1: number;
  spin: Vec3;
}

const LABEL_KINDS: Record<PinPartGroup, PinPartLabelId> = {
  confetti: 'confetti',
  masks: 'masks',
  jester_hat: 'masks',
  letters: 'letters',
  bristles: 'bristles',
  binding: 'binding',
  neck_rods: 'neckRods',
  pole: 'pole',
  pole_edges: 'pole',
  pole_tip: 'pole',
  collar_neck: 'pole',
  collar_binding: 'pole',
};

export const labelKindOf = (group: PinPartGroup): PinPartLabelId => LABEL_KINDS[group];

const HANDLE_AXIS_Y = -0.1;
const HANDLE_AXIS_Z = -0.6;
const BRISTLE_FAN_ORIGIN_X = 5.2;
const CONFETTI_ORIGIN: readonly [number, number] = [15, 0];
const MIN_RADIAL_OFFSET = 0.2;
const MAX_TUMBLE = (140 * Math.PI) / 180;

const normalise = (x: number, y: number, z: number): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};

const seeded = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const outwardWithLift = (
  centre: Vec3,
  origin: readonly [number, number],
  liftShare: number,
  biasY: number,
): Vec3 => {
  const planar = normalise(centre[0] - origin[0], centre[1] - origin[1], 0);
  const biased = normalise(planar[0], planar[1] + biasY, 0);
  return normalise(biased[0], biased[1], liftShare);
};

const radialAroundHandle = (centre: Vec3): Vec3 | null => {
  const y = centre[1] - HANDLE_AXIS_Y;
  const z = centre[2] - HANDLE_AXIS_Z;
  return Math.hypot(y, z) < MIN_RADIAL_OFFSET ? null : normalise(0, y, z);
};

const stagger = (window: readonly [number, number], share: number): readonly [number, number] => {
  const span = window[1] - window[0];
  const start = window[0] + share * span * 0.35;
  return [start, start + span * 0.65];
};

const planOf = (part: PartInput, index: number, random: () => number): PartPlan => {
  const { centre } = part;
  const base = { name: part.name, group: part.group, spin: [0, 0, 0] as Vec3 };

  switch (part.group) {
    case 'confetti': {
      const tumble = (): number => (random() * 2 - 1) * MAX_TUMBLE;
      return {
        ...base,
        direction: outwardWithLift(centre, CONFETTI_ORIGIN, 0.6, 0),
        distance: 22 + random() * 4,
        t0: 0,
        t1: 0.45,
        spin: [tumble(), tumble(), tumble()],
      };
    }
    case 'masks':
    case 'jester_hat': {
      const [t0, t1] = stagger([0.05, 0.5], random());
      return {
        ...base,
        direction: outwardWithLift(centre, [0, 0], 1.4, -0.6),
        distance: 16 + random() * 2,
        t0,
        t1,
      };
    }
    case 'letters': {
      const order = index % 3;
      return {
        ...base,
        direction: normalise(0, -0.6, 0.8),
        distance: 12,
        t0: 0.1 + order * 0.04,
        t1: 0.47 + order * 0.04,
      };
    }
    case 'bristles': {
      const fan = normalise(centre[0] - BRISTLE_FAN_ORIGIN_X, centre[1] - HANDLE_AXIS_Y, 0);
      const angle = Math.atan2(fan[1], fan[0]);
      const [t0, t1] = stagger([0.21, 0.72], (angle + Math.PI / 2) / Math.PI);
      return {
        ...base,
        direction: normalise(fan[0] * 7, fan[1] * 7, -5),
        distance: 7 + random() * 2,
        t0,
        t1,
      };
    }
    case 'binding': {
      const disc = part.name === 'binding_01' || part.name === 'binding_02';
      const radial = radialAroundHandle(centre) ?? normalise(0, -0.6, 0.8);
      const [t0, t1] = stagger([0.25, 0.75], random());
      return disc
        ? { ...base, direction: [1, 0, 0], distance: 8, t0, t1 }
        : {
            ...base,
            direction: normalise(1.5, radial[1] * 6, radial[2] * 6),
            distance: 6,
            t0,
            t1,
          };
    }
    case 'neck_rods': {
      const [t0, t1] = stagger([0.3, 0.8], random());
      return {
        ...base,
        direction: radialAroundHandle(centre) ?? normalise(0, -0.6, 0.8),
        distance: 7,
        t0,
        t1,
      };
    }
    case 'collar_neck':
    case 'collar_binding':
      return {
        ...base,
        direction: [Math.sign(centre[0]) || 1, 0, 0],
        distance: 4,
        t0: 0.35,
        t1: 0.85,
      };
    case 'pole_edges':
      return { ...base, direction: normalise(0, -0.5, 0.85), distance: 3, t0: 0.4, t1: 0.9 };
    case 'pole_tip':
      return { ...base, direction: [-1, 0, 0], distance: 10, t0: 0.4, t1: 0.9 };
    case 'pole':
      return { ...base, direction: normalise(-2, 0, -3), distance: 3.6, t0: 0.88, t1: 1 };
  }
};

export const planExplode = (parts: readonly PartInput[]): PartPlan[] => {
  const random = seeded(83);
  const letterIndex = new Map<string, number>();
  return parts.map((part) => {
    const index = letterIndex.get(part.group) ?? 0;
    letterIndex.set(part.group, index + 1);
    return planOf(part, index, random);
  });
};
