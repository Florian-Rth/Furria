import type { Object3D, Scene, WebGLRenderer } from 'three';
import {
  DirectionalLight,
  Euler,
  FramebufferTexture,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Vector2,
  Vector3,
  Vector4,
} from 'three';
import type { Vec3 } from '../engine/vec';
import type { SwarmMaterial } from './swarm-material';
import { createSwarmMaterial, SWARM_KINDS } from './swarm-material';
import { OPEN_MASK } from './uber-chunk';

export interface GalaxyView {
  rotation: Vec3;
  azimuth: number;
  elevation: number;
}

export interface Galaxy {
  mesh: Mesh;
  swarm: SwarmMaterial;
  captured: () => boolean;
  capture: (renderer: WebGLRenderer, scene: Scene, root: Object3D, view: GalaxyView) => void;
  release: () => void;
  dispose: () => void;
}

export const GALAXY_PINS = 100;
export const GALAXY_RADIUS = 280;
export const GALAXY_SPRITE_MM = 50;

const DOTS = 1600;
const CORE_RADIUS = 30;
const CORE_HOLE = 14;
const ARMS = 2;
const ARM_TWIST = 2.7;
const ARM_START = 30;
const NEIGHBOUR_SCALE = 0.42;
const TILE_OFFSETS: readonly Vec3[] = [
  [0, 0, 0],
  [0.3, -0.7, 0.4],
  [-0.25, 0.75, -0.5],
];
const MAX_TILE = 256;
const CAPTURE_FOV = 22;
const CAPTURE_HALF_MM = 25;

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

const gaussian = (random: () => number): number =>
  Math.sqrt(-2 * Math.log(Math.max(1e-6, random()))) * Math.cos(2 * Math.PI * random());

const armAngleOf = (radius: number, arm: number): number =>
  (arm * Math.PI * 2) / ARMS + ARM_TWIST * Math.log(Math.max(radius, ARM_START) / ARM_START);

const orbitsOf = (): { orbit: Float32Array; look: Float32Array; count: number } => {
  const random = seeded(100);
  const count = GALAXY_PINS + DOTS + 1;
  const orbit = new Float32Array(count * 4);
  const look = new Float32Array(count * 4);
  orbit.set([0, 0, 0, 0], 0);
  look.set([GALAXY_SPRITE_MM, 0, 0, SWARM_KINDS.centre], 0);
  for (let index = 1; index < GALAXY_PINS; index += 1) {
    const share = (index - 1 + random()) / (GALAXY_PINS - 1);
    const radius = ARM_START + 12 + (GALAXY_RADIUS - ARM_START - 12) * share ** 1.25;
    const arm = index % ARMS;
    const angle = armAngleOf(radius, arm) + gaussian(random) * 0.16;
    orbit.set([radius, angle, gaussian(random) * 3, Math.floor(random() * 3)], index * 4);
    look.set(
      [
        GALAXY_SPRITE_MM * NEIGHBOUR_SCALE * (0.8 + random() * 0.4),
        (random() - 0.5) * Math.PI * 1.4,
        random(),
        SWARM_KINDS.pin,
      ],
      index * 4,
    );
  }
  for (let dot = 0; dot < DOTS; dot += 1) {
    const index = GALAXY_PINS + dot;
    const inCore = random() < 0.16;
    const radius = inCore
      ? CORE_HOLE + Math.abs(gaussian(random)) * CORE_RADIUS
      : ARM_START * 0.6 + (GALAXY_RADIUS * 1.08 - ARM_START * 0.6) * random() ** 1.6;
    const spread = inCore ? Math.PI : 0.12 + 0.18 * (radius / GALAXY_RADIUS);
    const angle = inCore
      ? random() * Math.PI * 2
      : armAngleOf(radius, dot % ARMS) + gaussian(random) * spread;
    orbit.set([radius, angle, gaussian(random) * (inCore ? 5 : 2.5), 0], index * 4);
    look.set([1.4 + random() ** 3 * 3.2, 0, random(), SWARM_KINDS.dot], index * 4);
  }
  const core = GALAXY_PINS + DOTS;
  orbit.set([0, 0, 0, 0], core * 4);
  look.set([CORE_RADIUS * 4.5, 0, 0.5, SWARM_KINDS.core], core * 4);
  return { orbit, look, count };
};

export const createGalaxy = (): Galaxy => {
  const base = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = base.index;
  geometry.setAttribute('position', base.getAttribute('position'));
  geometry.setAttribute('normal', base.getAttribute('normal'));
  geometry.setAttribute('uv', base.getAttribute('uv'));
  const { orbit, look, count } = orbitsOf();
  geometry.setAttribute('aOrbit', new InstancedBufferAttribute(orbit, 4));
  geometry.setAttribute('aLook', new InstancedBufferAttribute(look, 4));
  geometry.instanceCount = count;
  const swarm = createSwarmMaterial('galaxy');
  const mesh = new Mesh(geometry, swarm.material);
  mesh.name = 'galaxy';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;
  const camera = new PerspectiveCamera(CAPTURE_FOV, 1, 1, 2000);
  const savedPosition = new Vector3();
  const savedQuaternion = new Quaternion();
  const savedScale = new Vector3();
  const savedViewport = new Vector4();
  const savedSize = new Vector2();
  const baseRotation = new Quaternion();
  const offsetRotation = new Quaternion();
  const euler = new Euler();
  const tilePosition = new Vector2();
  let texture: FramebufferTexture | null = null;

  const capture = (
    renderer: WebGLRenderer,
    scene: Scene,
    root: Object3D,
    view: GalaxyView,
  ): void => {
    const ratio = renderer.getPixelRatio();
    renderer.getSize(savedSize);
    const bufferWidth = Math.floor(savedSize.x * ratio);
    const bufferHeight = Math.floor(savedSize.y * ratio);
    const tile = Math.min(MAX_TILE, Math.floor(bufferWidth / TILE_OFFSETS.length), bufferHeight);
    if (tile < 32) {
      return;
    }
    texture?.dispose();
    const next = new FramebufferTexture(tile * TILE_OFFSETS.length, tile);
    next.minFilter = LinearFilter;
    next.magFilter = LinearFilter;
    next.generateMipmaps = false;
    const hidden: Object3D[] = [];
    for (const child of scene.children) {
      if (child !== root && !(child instanceof DirectionalLight) && child.visible) {
        child.visible = false;
        hidden.push(child);
      }
    }
    savedPosition.copy(root.position);
    savedQuaternion.copy(root.quaternion);
    savedScale.copy(root.scale);
    renderer.getViewport(savedViewport);
    const autoClear = renderer.autoClear;
    renderer.autoClear = true;
    renderer.setScissorTest(true);
    const distance = CAPTURE_HALF_MM / Math.tan(((CAPTURE_FOV / 2) * Math.PI) / 180);
    camera.position.set(
      Math.sin(view.azimuth) * Math.cos(view.elevation) * distance,
      Math.sin(view.elevation) * distance,
      Math.cos(view.azimuth) * Math.cos(view.elevation) * distance,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    root.position.set(0, 0, 0);
    root.scale.setScalar(1);
    baseRotation.setFromEuler(euler.set(view.rotation[0], view.rotation[1], view.rotation[2]));
    TILE_OFFSETS.forEach((offset, index) => {
      offsetRotation.setFromEuler(euler.set(offset[0], offset[1], offset[2]));
      root.quaternion.copy(baseRotation).premultiply(offsetRotation);
      root.updateMatrixWorld(true);
      const x = (index * tile) / ratio;
      renderer.setViewport(x, 0, tile / ratio, tile / ratio);
      renderer.setScissor(x, 0, tile / ratio, tile / ratio);
      renderer.render(scene, camera);
    });
    renderer.copyFramebufferToTexture(next, tilePosition.set(0, 0));
    renderer.setScissorTest(false);
    renderer.setViewport(savedViewport);
    renderer.autoClear = autoClear;
    root.position.copy(savedPosition);
    root.quaternion.copy(savedQuaternion);
    root.scale.copy(savedScale);
    root.updateMatrixWorld(true);
    for (const node of hidden) {
      node.visible = true;
    }
    texture = next;
    swarm.uniforms.uMap.value = next;
  };

  return {
    mesh,
    swarm,
    captured: () => texture !== null,
    capture,
    release: () => {
      swarm.uniforms.uMap.value = OPEN_MASK;
      texture?.dispose();
      texture = null;
    },
    dispose: () => {
      texture?.dispose();
      texture = null;
      base.dispose();
      geometry.dispose();
      swarm.material.dispose();
    },
  };
};
