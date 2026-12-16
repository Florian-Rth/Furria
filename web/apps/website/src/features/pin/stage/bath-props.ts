import type { Camera, Matrix4, Mesh, Plane, Vector3 } from 'three';
import {
  BoxGeometry,
  Color,
  Group,
  PlaneGeometry,
  Mesh as ThreeMesh,
  Vector3 as Vector,
} from 'three';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';
import type { ParticleSystem } from './particles';
import { createFreeParticles, createStreamParticles } from './particles';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import { surfaceSamplesOf, tipsOf } from './surface-samples';
import type { SurfaceLook } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

const STREAM_COUNT = 600;
const BUBBLE_COUNT = 75;
const TIP_COUNT = 5;
const TIP_SPACING = 9;
const PLATE_DEPTH_MM = 1.6;
const PLATE_LOOK: SurfaceLook = {
  color: [0.8, 0.42, 0.3],
  metalness: 1,
  roughness: 0.5,
  envIntensity: 0.9,
  mottle: 0.12,
};
const PLATE_EDGE = new Color(1.5, 0.5, 0.16);
const PLATE_INNER = new Color(0.5, 0.15, 0.04);
const PLATE_HALO = new Color(0.26, 0.08, 0.025);
const STREAM_COPPER = new Color(1, 0.48, 0.22).multiplyScalar(0.85);
const STREAM_HOT = new Color(1.6, 0.95, 0.55);
const BUBBLE_COOL = new Color(0.55, 0.66, 0.7).multiplyScalar(0.55);
const STREAM_SIZE = 0.42;
const BUBBLE_SIZE = 1.2;
const DESKTOP_COPY_EDGE: readonly [number, number] = [0.4, 0.5];
const PHONE_COPY_EDGE: readonly [number, number] = [0.66, 0.56];

export interface BathPlate {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  yaw: number;
  glow: number;
}

export interface BathFrame {
  time: number;
  pinMatrix: Matrix4;
  viewHeight: number;
  plate: BathPlate;
  stream: number;
  speed: number;
  crowd: number;
  crowdSlots: number;
  murk: number;
  settle: number;
  bubbles: number;
  centre: Vector3;
  spread: Vector3;
  targets: readonly Vector3[];
  alive: readonly number[];
  targetCount: number;
}

export interface BathProps {
  group: Group;
  prepare: (metal: Mesh | null, outline: readonly Vector3[]) => boolean;
  update: (frame: BathFrame, camera: Camera, desktop: boolean) => void;
  dispose: () => void;
}

export const createBathFrame = (
  pinMatrix: Matrix4,
  centre: Vector3,
  spread: Vector3,
): BathFrame => ({
  time: 0,
  pinMatrix,
  viewHeight: 1,
  plate: { x: 0, y: 0, z: 0, width: 30, height: 50, yaw: 0, glow: 1 },
  stream: 0,
  speed: 0.12,
  crowd: 0,
  crowdSlots: 16,
  murk: 0,
  settle: 0,
  bubbles: 0,
  centre,
  spread,
  targets: [],
  alive: [],
  targetCount: 1,
});

const smooth = (edge0: number, edge1: number, value: number): number => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export const createBathProps = (shared: UberSharedUniforms, clip: Plane): BathProps => {
  const group = new Group();
  group.name = 'bath-props';
  const slab: SurfaceMaterial = createSurfaceMaterial(shared, clip, PLATE_LOOK);
  slab.uniforms.uRimColor.value.copy(PLATE_EDGE);
  slab.uniforms.uPulseColor.value.copy(PLATE_INNER);
  const slabGeometry = new BoxGeometry(1, 1, 1);
  const plate = new ThreeMesh(slabGeometry, slab.material);
  const haloGeometry = new PlaneGeometry(1, 1);
  const halo: GlowMaterial = createGlowMaterial('radial', PLATE_HALO.clone());
  const plateHalo = new ThreeMesh(haloGeometry, halo.material);
  plateHalo.renderOrder = 2;
  const bubbles: ParticleSystem = createFreeParticles('bubbles', BUBBLE_COUNT, 71);
  bubbles.uniforms.uColor.value.copy(BUBBLE_COOL);
  bubbles.uniforms.uSize.value = BUBBLE_SIZE;
  bubbles.uniforms.uSpeed.value = 0.05;
  group.add(plateHalo, plate, bubbles.points);
  let stream: ParticleSystem | null = null;
  const projected = new Vector();

  const gateOf = (camera: Camera, desktop: boolean, spot: BathPlate): number => {
    projected.set(spot.x, spot.y, spot.z).project(camera);
    if (desktop) {
      const x = projected.x * 0.5 + 0.5;
      return smooth(DESKTOP_COPY_EDGE[0], DESKTOP_COPY_EDGE[1], x);
    }
    const y = 0.5 - projected.y * 0.5;
    return smooth(PHONE_COPY_EDGE[0], PHONE_COPY_EDGE[1], y);
  };

  return {
    group,
    prepare: (metal, outline) => {
      if (stream !== null || metal === null) {
        return false;
      }
      const system = createStreamParticles(
        surfaceSamplesOf(metal, STREAM_COUNT),
        tipsOf(outline, TIP_COUNT, TIP_SPACING),
        43,
      );
      system.uniforms.uColor.value.copy(STREAM_COPPER);
      system.uniforms.uHot.value.copy(STREAM_HOT);
      system.uniforms.uSize.value = STREAM_SIZE;
      group.add(system.points);
      stream = system;
      return true;
    },
    update: (frame, camera, desktop) => {
      const { plate: spot } = frame;
      const gate = gateOf(camera, desktop, spot);
      const glow = spot.glow * gate;
      plate.position.set(spot.x, spot.y, spot.z);
      plate.rotation.set(0, spot.yaw, 0);
      plate.scale.set(spot.width, spot.height, PLATE_DEPTH_MM);
      plateHalo.position.set(spot.x, spot.y, spot.z - 2);
      plateHalo.rotation.set(0, spot.yaw, 0);
      const haloSize = Math.max(spot.width, spot.height) * 2.6;
      plateHalo.scale.set(haloSize, haloSize, 1);
      slab.uniforms.uRimAmount.value = 1.5 * glow;
      slab.uniforms.uPulse.value = 0.3 * glow;
      slab.uniforms.uEnvScale.value = PLATE_LOOK.envIntensity * (0.4 + 0.6 * glow);
      halo.uniforms.uOpacity.value = glow;
      plate.visible = glow > 0.002;
      plateHalo.visible = plate.visible;
      bubbles.uniforms.uTime.value = frame.time;
      bubbles.uniforms.uViewHeight.value = frame.viewHeight;
      bubbles.uniforms.uOpacity.value = frame.bubbles;
      bubbles.uniforms.uCentre.value.copy(frame.centre);
      bubbles.uniforms.uSpread.value.copy(frame.spread);
      bubbles.points.visible = frame.bubbles > 0.002;
      if (stream === null) {
        return;
      }
      const { uniforms } = stream;
      stream.points.visible = frame.stream > 0.002;
      uniforms.uTime.value = frame.time;
      uniforms.uViewHeight.value = frame.viewHeight;
      uniforms.uOpacity.value = frame.stream * (0.3 + 0.7 * gate);
      uniforms.uSpeed.value = frame.speed;
      uniforms.uCrowd.value = frame.crowd;
      uniforms.uCrowdSlots.value = frame.crowdSlots;
      uniforms.uMurk.value = frame.murk;
      uniforms.uSettle.value = frame.settle;
      uniforms.uPinMatrix.value.copy(frame.pinMatrix);
      uniforms.uSource.value.set(spot.x, spot.y, spot.z);
      uniforms.uSourceSize.value.set(spot.width * 0.3, spot.height * 0.9, spot.width * 0.3);
      uniforms.uCentre.value.copy(frame.centre);
      uniforms.uSpread.value.copy(frame.spread);
      stream.setTargets(frame.targets, frame.alive, frame.targetCount);
    },
    dispose: () => {
      slabGeometry.dispose();
      haloGeometry.dispose();
      slab.material.dispose();
      halo.material.dispose();
      bubbles.dispose();
      stream?.dispose();
    },
  };
};
