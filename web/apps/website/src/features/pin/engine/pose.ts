import type { PinModelId } from '../pin-assets';
import { PIN_MODEL_IDS } from '../pin-assets';
import type { PinCopyLayout, PinGrade } from '../pin-sections';
import type { SurfaceLook } from '../stage/surfaces';
import { SURFACES } from '../stage/surfaces';
import { DEG } from './easing';
import type { GradeWeights } from './grades';
import { gradeWeightsOf } from './grades';
import type { Vec3 } from './vec';
import { ZERO3 } from './vec';

export interface StageRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CameraPose {
  azimuth: number;
  elevation: number;
  roll: number;
  dolly: number;
  trueScale: number;
  target: Vec3;
  fov: number;
  free: number;
  eye: Vec3;
  look: Vec3;
  up: Vec3;
  box: number;
  boxWorld: number;
  boxCentre: Vec3;
  boxHalf: Vec3;
}

export interface PinPose {
  position: Vec3;
  rotation: Vec3;
  spin: Vec3;
  scale: number;
}

export interface EnamelPose {
  fill: number;
  opacity: number;
  lift: number;
}

export interface ExplodePose {
  amount: number;
  knoll: number;
  tease: number;
}

export type ModelWeights = Readonly<Record<PinModelId, number>>;

export interface StagePose {
  camera: CameraPose;
  rect: StageRect;
  pin: PinPose;
  surface: SurfaceLook;
  enamel: EnamelPose;
  explode: ExplodePose;
  models: ModelWeights;
  envTurn: number;
  envIntensity: number;
  key: number;
  rim: number;
  grade: GradeWeights;
  stageOpacity: number;
  stageLight: number;
  graze: number;
  grazeElevation: number;
  shimmer: number;
  murk: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export const DESKTOP_MIN_WIDTH = 900;

export const isDesktop = (viewport: Viewport): boolean => viewport.width >= DESKTOP_MIN_WIDTH;

export const HERO_ROTATION: Vec3 = [12 * DEG, -18 * DEG, 38 * DEG];

export const BASE_FOV = 26;

export const PIN_UP: Vec3 = [0, 0, 1];

export const FIT_CAMERA: CameraPose = {
  azimuth: 0,
  elevation: 0,
  roll: 0,
  dolly: 1,
  trueScale: 0,
  target: ZERO3,
  fov: BASE_FOV,
  free: 0,
  eye: ZERO3,
  look: ZERO3,
  up: PIN_UP,
  box: 0,
  boxWorld: 0,
  boxCentre: ZERO3,
  boxHalf: ZERO3,
};

export const fitCamera = (change: Partial<CameraPose>): CameraPose => ({
  ...FIT_CAMERA,
  ...change,
});

const PHONE_RECTS: Record<PinCopyLayout, StageRect> = {
  split: { x: 0, y: 0.08, width: 1, height: 0.64 },
  'lower-third': { x: 0, y: 0, width: 1, height: 1 },
  top: { x: 0, y: 0.3, width: 1, height: 0.7 },
  under: { x: 0, y: 0, width: 1, height: 0.6 },
  flow: { x: 0, y: 0, width: 1, height: 1 },
};

const DESKTOP_RECTS: Record<PinCopyLayout, StageRect> = {
  split: { x: 0.44, y: 0.04, width: 0.54, height: 0.92 },
  'lower-third': { x: 0, y: 0, width: 1, height: 1 },
  top: { x: 0.44, y: 0.04, width: 0.54, height: 0.92 },
  under: { x: 0.15, y: 0, width: 0.7, height: 0.72 },
  flow: { x: 0, y: 0, width: 1, height: 1 },
};

export const stageRectOf = (layout: PinCopyLayout, viewport: Viewport): StageRect =>
  isDesktop(viewport) ? DESKTOP_RECTS[layout] : PHONE_RECTS[layout];

export const modelWeights = (visible: readonly PinModelId[]): ModelWeights => ({
  '01': visible.includes('01') ? 1 : 0,
  '02': visible.includes('02') ? 1 : 0,
  '03': visible.includes('03') ? 1 : 0,
  '06': visible.includes('06') ? 1 : 0,
  '06-lod': visible.includes('06-lod') ? 1 : 0,
  '07': visible.includes('07') ? 1 : 0,
  '08': visible.includes('08') ? 1 : 0,
});

const heroPoses = new Map<string, StagePose>();

export const heroPose = (layout: PinCopyLayout, grade: PinGrade, viewport: Viewport): StagePose => {
  const desktop = isDesktop(viewport);
  const key = `${layout}|${grade}|${desktop ? 'desktop' : 'phone'}`;
  const cached = heroPoses.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const pose: StagePose = {
    camera: FIT_CAMERA,
    rect: stageRectOf(layout, viewport),
    pin: { position: ZERO3, rotation: HERO_ROTATION, spin: ZERO3, scale: 1 },
    surface: SURFACES.goldHero,
    enamel: { fill: 1, opacity: 1, lift: 0 },
    explode: { amount: 0, knoll: 0, tease: 0 },
    models: modelWeights(['06']),
    envTurn: 0.4,
    envIntensity: 1,
    key: 1.2,
    rim: 1.6,
    grade: gradeWeightsOf(grade),
    stageOpacity: 1,
    stageLight: 1,
    graze: 0,
    grazeElevation: 12 * DEG,
    shimmer: 0,
    murk: 0,
  };
  heroPoses.set(key, pose);
  return pose;
};

export interface WeightedPose {
  pose: StagePose;
  weight: number;
}

type MutableVec3 = [number, number, number];

interface PoseAccumulator {
  camera: Omit<CameraPose, 'target' | 'eye' | 'look' | 'up' | 'boxCentre' | 'boxHalf'> & {
    target: MutableVec3;
    eye: MutableVec3;
    look: MutableVec3;
    up: MutableVec3;
    boxCentre: MutableVec3;
    boxHalf: MutableVec3;
  };
  rect: StageRect;
  pin: { position: MutableVec3; rotation: MutableVec3; spin: MutableVec3; scale: number };
  surface: { color: MutableVec3; metalness: number; roughness: number; envIntensity: number };
  enamel: EnamelPose;
  explode: ExplodePose;
  models: Record<PinModelId, number>;
  envTurn: number;
  envIntensity: number;
  key: number;
  rim: number;
  grade: Record<PinGrade, number>;
  stageOpacity: number;
  stageLight: number;
  graze: number;
  grazeElevation: number;
  shimmer: number;
  murk: number;
}

export interface PoseBlender {
  blend: (entries: readonly WeightedPose[]) => StagePose | null;
}

const addVec = (into: MutableVec3, value: Vec3, weight: number): void => {
  into[0] += value[0] * weight;
  into[1] += value[1] * weight;
  into[2] += value[2] * weight;
};

const resetVec = (into: MutableVec3): void => {
  into[0] = 0;
  into[1] = 0;
  into[2] = 0;
};

const GRADE_IDS: readonly PinGrade[] = ['neutral', 'cool', 'cold', 'warm'];

const emptyAccumulator = (): PoseAccumulator => ({
  camera: {
    azimuth: 0,
    elevation: 0,
    roll: 0,
    dolly: 0,
    trueScale: 0,
    target: [0, 0, 0],
    fov: 0,
    free: 0,
    eye: [0, 0, 0],
    look: [0, 0, 0],
    up: [0, 0, 0],
    box: 0,
    boxWorld: 0,
    boxCentre: [0, 0, 0],
    boxHalf: [0, 0, 0],
  },
  rect: { x: 0, y: 0, width: 0, height: 0 },
  pin: { position: [0, 0, 0], rotation: [0, 0, 0], spin: [0, 0, 0], scale: 0 },
  surface: { color: [0, 0, 0], metalness: 0, roughness: 0, envIntensity: 0 },
  enamel: { fill: 0, opacity: 0, lift: 0 },
  explode: { amount: 0, knoll: 0, tease: 0 },
  models: { '01': 0, '02': 0, '03': 0, '06': 0, '06-lod': 0, '07': 0, '08': 0 },
  envTurn: 0,
  envIntensity: 0,
  key: 0,
  rim: 0,
  grade: { neutral: 0, cool: 0, cold: 0, warm: 0 },
  stageOpacity: 0,
  stageLight: 0,
  graze: 0,
  grazeElevation: 0,
  shimmer: 0,
  murk: 0,
});

const resetAccumulator = (out: PoseAccumulator): void => {
  const { camera, rect, pin, surface, enamel, explode } = out;
  camera.azimuth = 0;
  camera.elevation = 0;
  camera.roll = 0;
  camera.dolly = 0;
  camera.trueScale = 0;
  camera.fov = 0;
  camera.free = 0;
  resetVec(camera.target);
  resetVec(camera.eye);
  resetVec(camera.look);
  resetVec(camera.up);
  camera.box = 0;
  camera.boxWorld = 0;
  resetVec(camera.boxCentre);
  resetVec(camera.boxHalf);
  rect.x = 0;
  rect.y = 0;
  rect.width = 0;
  rect.height = 0;
  resetVec(pin.position);
  resetVec(pin.rotation);
  resetVec(pin.spin);
  pin.scale = 0;
  resetVec(surface.color);
  surface.metalness = 0;
  surface.roughness = 0;
  surface.envIntensity = 0;
  enamel.fill = 0;
  enamel.opacity = 0;
  enamel.lift = 0;
  explode.amount = 0;
  explode.knoll = 0;
  explode.tease = 0;
  for (const id of PIN_MODEL_IDS) {
    out.models[id] = 0;
  }
  for (const grade of GRADE_IDS) {
    out.grade[grade] = 0;
  }
  out.envTurn = 0;
  out.envIntensity = 0;
  out.key = 0;
  out.rim = 0;
  out.stageOpacity = 0;
  out.stageLight = 0;
  out.graze = 0;
  out.grazeElevation = 0;
  out.shimmer = 0;
  out.murk = 0;
};

const accumulate = (out: PoseAccumulator, pose: StagePose, w: number): void => {
  const { camera, rect, pin, surface, enamel, explode } = out;
  camera.azimuth += pose.camera.azimuth * w;
  camera.elevation += pose.camera.elevation * w;
  camera.roll += pose.camera.roll * w;
  camera.dolly += pose.camera.dolly * w;
  camera.trueScale += pose.camera.trueScale * w;
  camera.fov += pose.camera.fov * w;
  addVec(camera.target, pose.camera.target, w);
  const freeWeight = pose.camera.free * w;
  camera.free += freeWeight;
  addVec(camera.eye, pose.camera.eye, freeWeight);
  addVec(camera.look, pose.camera.look, freeWeight);
  addVec(camera.up, pose.camera.up, freeWeight);
  const boxWeight = pose.camera.box * w;
  camera.box += boxWeight;
  camera.boxWorld += pose.camera.boxWorld * boxWeight;
  addVec(camera.boxCentre, pose.camera.boxCentre, boxWeight);
  addVec(camera.boxHalf, pose.camera.boxHalf, boxWeight);
  rect.x += pose.rect.x * w;
  rect.y += pose.rect.y * w;
  rect.width += pose.rect.width * w;
  rect.height += pose.rect.height * w;
  addVec(pin.position, pose.pin.position, w);
  addVec(pin.rotation, pose.pin.rotation, w);
  addVec(pin.spin, pose.pin.spin, w);
  pin.scale += pose.pin.scale * w;
  addVec(surface.color, pose.surface.color, w);
  surface.metalness += pose.surface.metalness * w;
  surface.roughness += pose.surface.roughness * w;
  surface.envIntensity += pose.surface.envIntensity * w;
  enamel.fill += pose.enamel.fill * w;
  enamel.opacity += pose.enamel.opacity * w;
  enamel.lift += pose.enamel.lift * w;
  explode.amount += pose.explode.amount * w;
  explode.knoll += pose.explode.knoll * w;
  explode.tease += pose.explode.tease * w;
  for (const id of PIN_MODEL_IDS) {
    out.models[id] += pose.models[id] * w;
  }
  for (const grade of GRADE_IDS) {
    out.grade[grade] += pose.grade[grade] * w;
  }
  out.envTurn += pose.envTurn * w;
  out.envIntensity += pose.envIntensity * w;
  out.key += pose.key * w;
  out.rim += pose.rim * w;
  out.stageOpacity += pose.stageOpacity * w;
  out.stageLight += pose.stageLight * w;
  out.graze += pose.graze * w;
  out.grazeElevation += pose.grazeElevation * w;
  out.shimmer += pose.shimmer * w;
  out.murk += pose.murk * w;
};

const scaleVec = (into: MutableVec3, scale: number): void => {
  into[0] *= scale;
  into[1] *= scale;
  into[2] *= scale;
};

const normaliseFree = (out: PoseAccumulator): void => {
  const { camera } = out;
  if (camera.box > 0) {
    camera.boxWorld /= camera.box;
    scaleVec(camera.boxCentre, 1 / camera.box);
    scaleVec(camera.boxHalf, 1 / camera.box);
  }
  if (camera.free <= 0) {
    return;
  }
  const scale = 1 / camera.free;
  scaleVec(camera.eye, scale);
  scaleVec(camera.look, scale);
  scaleVec(camera.up, scale);
};

export const createPoseBlender = (): PoseBlender => {
  const out = emptyAccumulator();

  return {
    blend: (entries) => {
      let total = 0;
      let only: StagePose | null = null;
      let present = 0;
      for (const entry of entries) {
        if (entry.weight > 0) {
          total += entry.weight;
          only = entry.pose;
          present += 1;
        }
      }
      if (present === 0) {
        return null;
      }
      if (present === 1) {
        return only;
      }
      resetAccumulator(out);
      for (const entry of entries) {
        if (entry.weight > 0) {
          accumulate(out, entry.pose, entry.weight / total);
        }
      }
      normaliseFree(out);
      return out;
    },
  };
};

export const composePose = (
  into: StagePose,
  base: StagePose,
  change: Partial<StagePose>,
): StagePose => Object.assign(into, base, change);
