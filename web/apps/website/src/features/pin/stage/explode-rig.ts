import type { IUniform, Object3D } from 'three';
import { Box3, Euler, Group, Mesh, Quaternion, Vector3 } from 'three';
import { clamp01, easeInOutCubic, easeOutBack, easeOutExpo } from '../engine/easing';
import { toVec3 } from '../engine/vec';
import type { PinPartLabelId } from '../pin-content';
import type { PinPartGroup } from '../pin-schemas';
import { PartExtrasSchema } from '../pin-schemas';
import { PinAssetError } from './asset-loader';
import type { PartPlan } from './explode-plan';
import { labelKindOf, planExplode } from './explode-plan';
import type { KnollAxis } from './knoll-pose';
import { knollPoseOf } from './knoll-pose';

export interface PartPivot {
  pivot: Group;
  home: Vector3;
  box: Box3;
  size: Vector3;
  plan: PartPlan;
  kind: PinPartLabelId;
  knoll: Vector3;
  knollAlign: Quaternion;
  knollTurn: Quaternion;
  knollSize: Vector3;
  axial: number;
  knollDelay: number;
  snapDelay: number;
  phase: number;
  pulse: IUniform<number>;
}

export interface ExplodeState {
  explode: number;
  knoll: number;
  snap: number;
  breathe: number;
  time: number;
  pulse: boolean;
  axial: number;
}

export interface ExplodeRig {
  group: Group;
  pivots: readonly PartPivot[];
  hostOf: (point: Vector3, groups: ReadonlySet<PinPartGroup>) => PartPivot | null;
  setTease: (millimetres: number) => void;
  apply: (state: ExplodeState) => void;
  departed: (explode: number) => number;
  positionOf: (part: PartPivot, state: ExplodeState, into: Vector3) => Vector3;
  turnOf: (part: PartPivot, state: ExplodeState, into: Quaternion) => Quaternion;
}

export const SNAP_PART_SECONDS = 0.17;
export const SNAP_SPREAD_SECONDS = 0.14;
export const SNAP_LAST_DELAY = 0.2;
export const SNAP_PULSE_SECONDS = 0.09;
export const KNOLL_SPREAD = 0.45;
export const KNOLL_TILT = -15 * (Math.PI / 180);

const HOST_TOLERANCE = 0.3;
const IDENTITY = new Quaternion();
const PART_COUNT = 83;
const BREATHE_MM = 0.15;
const SNAP_OVERSHOOT = 1.25;
const KNOLL_DEPTH_MM = 7;
const KNOLL_AXES: Record<PinPartLabelId, KnollAxis> = {
  enamel: 'keep',
  confetti: 'keep',
  masks: 'keep',
  letters: 'keep',
  bristles: 'vertical',
  binding: 'horizontal',
  neckRods: 'vertical',
  pole: 'horizontal',
};
const AXIAL_MM: Record<PinPartLabelId, number> = {
  enamel: 0,
  confetti: 7,
  masks: 7,
  letters: -9,
  bristles: 6,
  binding: 1.5,
  neckRods: -2.5,
  pole: -6,
};
const LAST_KINDS: ReadonlySet<PinPartLabelId> = new Set(['neckRods', 'pole']);
const KIND_ORDER: readonly PinPartLabelId[] = [
  'enamel',
  'confetti',
  'masks',
  'letters',
  'bristles',
  'binding',
  'neckRods',
  'pole',
];

const meshesOf = (scene: Object3D): Mesh[] => {
  const meshes: Mesh[] = [];
  scene.traverse((node) => {
    if (node instanceof Mesh) {
      meshes.push(node);
    }
  });
  return meshes;
};

export const knollDelayOf = (kind: PinPartLabelId): number =>
  (Math.max(0, KIND_ORDER.indexOf(kind)) / (KIND_ORDER.length - 1)) * KNOLL_SPREAD;

export const knollDepthOf = (knoll: number, delay: number): number =>
  Math.sin(Math.PI * clamp01((knoll - delay) / (1 - KNOLL_SPREAD))) * KNOLL_DEPTH_MM;

export const knollAmountOf = (knoll: number, delay: number): number =>
  easeInOutCubic(clamp01((knoll - delay) / (1 - KNOLL_SPREAD)));

export const snapAmountOf = (seconds: number, delay: number): number =>
  seconds <= 0 ? 0 : clamp01((seconds - delay) / SNAP_PART_SECONDS);

export const snapEaseOf = (amount: number): number => {
  if (amount <= 0) {
    return 0;
  }
  if (amount >= 1) {
    return 1;
  }
  return easeOutBack(amount, SNAP_OVERSHOOT);
};

const assignSnapDelays = (pivots: PartPivot[]): void => {
  const early = pivots
    .filter((part) => !LAST_KINDS.has(part.kind))
    .sort((a, b) => b.home.length() - a.home.length());
  const late = pivots
    .filter((part) => LAST_KINDS.has(part.kind))
    .sort((a, b) => b.home.length() - a.home.length());
  early.forEach((part, index) => {
    part.snapDelay = (index / Math.max(1, early.length - 1)) * SNAP_SPREAD_SECONDS;
  });
  late.forEach((part, index) => {
    part.snapDelay =
      SNAP_SPREAD_SECONDS +
      0.01 +
      (index / Math.max(1, late.length - 1)) * (SNAP_LAST_DELAY - SNAP_SPREAD_SECONDS - 0.01);
  });
};

export const createExplodeRig = (
  scene: Object3D,
  applyMaterial: (mesh: Mesh) => IUniform<number>,
): ExplodeRig => {
  const group = new Group();
  group.name = 'pin-parts';
  scene.updateMatrixWorld(true);
  const meshes = meshesOf(scene);
  if (meshes.length !== PART_COUNT) {
    throw new PinAssetError('07', `expected ${PART_COUNT} parts, found ${meshes.length}`);
  }
  const inputs = meshes.map((mesh) => {
    const extras = PartExtrasSchema.safeParse(mesh.userData);
    if (!extras.success) {
      throw new PinAssetError('07', `part ${mesh.name} has no group`);
    }
    const box = new Box3().setFromObject(mesh);
    const centre = box.getCenter(new Vector3());
    return {
      mesh,
      box,
      centre,
      input: { name: mesh.name, group: extras.data.group, centre: toVec3(centre.toArray()) },
    };
  });
  const scratch = new Vector3();
  const plans = planExplode(inputs.map((entry) => entry.input));
  const pivots = inputs.map((entry, index): PartPivot => {
    const pivot = new Group();
    pivot.name = `pivot-${entry.mesh.name}`;
    pivot.position.copy(entry.centre);
    group.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(entry.mesh);
    const pulse = applyMaterial(entry.mesh);
    const plan = plans[index];
    if (plan === undefined) {
      throw new PinAssetError('07', `no plan for ${entry.mesh.name}`);
    }
    const kind = labelKindOf(plan.group);
    const knollPose = knollPoseOf(pivot, KNOLL_AXES[kind], KNOLL_TILT);
    return {
      pivot,
      home: entry.centre.clone(),
      box: entry.box,
      size: entry.box.getSize(new Vector3()),
      plan,
      kind,
      knoll: entry.centre.clone(),
      knollAlign: knollPose.turn,
      knollTurn: knollPose.turn.clone(),
      knollSize: knollPose.size,
      axial: AXIAL_MM[kind],
      knollDelay: knollDelayOf(kind),
      snapDelay: 0,
      phase: (index * 2.399) % (Math.PI * 2),
      pulse,
    };
  });
  assignSnapDelays(pivots);

  const tumbleEuler = new Euler();

  const positionOf = (part: PartPivot, state: ExplodeState, into: Vector3): Vector3 => {
    const { home, plan } = part;
    const local = easeOutExpo(clamp01((state.explode - plan.t0) / (plan.t1 - plan.t0)));
    const reach = plan.distance * local;
    const k = knollAmountOf(state.knoll, part.knollDelay);
    const s = snapEaseOf(snapAmountOf(state.snap, part.snapDelay));
    const breath = state.breathe * BREATHE_MM * Math.sin(state.time * 1.4 + part.phase);
    const x = home.x + plan.direction[0] * reach + part.axial * state.axial * local;
    const y = home.y + plan.direction[1] * reach;
    const z = home.z + plan.direction[2] * reach;
    const kx = x + (part.knoll.x - x) * k;
    const ky = y + (part.knoll.y - y) * k;
    const kz = z + (part.knoll.z - z) * k + breath + knollDepthOf(state.knoll, part.knollDelay);
    return into.set(kx + (home.x - kx) * s, ky + (home.y - ky) * s, kz + (home.z - kz) * s);
  };

  const turnOf = (part: PartPivot, state: ExplodeState, into: Quaternion): Quaternion => {
    const { plan } = part;
    const local = easeOutExpo(clamp01((state.explode - plan.t0) / (plan.t1 - plan.t0)));
    const k = knollAmountOf(state.knoll, part.knollDelay);
    const s = Math.min(1, snapEaseOf(snapAmountOf(state.snap, part.snapDelay)));
    return into
      .setFromEuler(
        tumbleEuler.set(plan.spin[0] * local, plan.spin[1] * local, plan.spin[2] * local),
      )
      .slerp(part.knollTurn, k)
      .slerp(IDENTITY, Math.max(0, s));
  };

  const hostOf = (point: Vector3, groups: ReadonlySet<PinPartGroup>): PartPivot | null => {
    let host: PartPivot | null = null;
    let hostScore = Number.POSITIVE_INFINITY;
    for (const candidate of pivots) {
      if (!groups.has(candidate.plan.group)) {
        continue;
      }
      const inside = candidate.box.distanceToPoint(point) <= HOST_TOLERANCE;
      const size = candidate.box.getSize(scratch);
      const score = inside
        ? size.x * size.y * size.z
        : 1e9 + candidate.home.distanceToSquared(point);
      if (score < hostScore) {
        hostScore = score;
        host = candidate;
      }
    }
    return host;
  };

  return {
    group,
    pivots,
    hostOf,
    setTease: (millimetres) => {
      for (const { pivot, home, plan, pulse } of pivots) {
        pivot.position.set(
          home.x + plan.direction[0] * millimetres,
          home.y + plan.direction[1] * millimetres,
          home.z + plan.direction[2] * millimetres,
        );
        pivot.quaternion.identity();
        pulse.value = 0;
      }
    },
    departed: (explode) => {
      let count = 0;
      for (const { plan } of pivots) {
        if (explode > plan.t0) {
          count += 1;
        }
      }
      return count;
    },
    positionOf,
    turnOf,
    apply: (state) => {
      for (const part of pivots) {
        const { pivot } = part;
        positionOf(part, state, pivot.position);
        turnOf(part, state, pivot.quaternion);
        const arrived = state.snap - part.snapDelay - SNAP_PART_SECONDS;
        part.pulse.value =
          state.pulse && arrived >= 0 && arrived < SNAP_PULSE_SECONDS
            ? 1 - arrived / SNAP_PULSE_SECONDS
            : 0;
      }
    },
  };
};
