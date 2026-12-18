import {
  BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix3,
  Mesh,
  Vector3,
} from 'three';
import type { ExplodeRig } from './explode-rig';
import type { SwarmMaterial } from './swarm-material';
import { createSwarmMaterial } from './swarm-material';

export interface ConfettiBurst {
  group: Group;
  swarm: SwarmMaterial;
  dispose: () => void;
}

export const CONFETTI_PIECES = 220;
export const CONFETTI_SCALE = 1.1;

const SPREAD_X = 75;
const SPREAD_Z = 45;
const START_LOW = 55;
const START_HIGH = 190;
const WHITE_SHARE = 0.42;
const FLAKE_DEPTH = 0.08;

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

const bakedOf = (mesh: Mesh): InstancedBufferGeometry | null => {
  const source = mesh.geometry;
  const position = source.getAttribute('position');
  const normal = source.getAttribute('normal');
  if (position === undefined || normal === undefined) {
    return null;
  }
  mesh.updateMatrix();
  const matrix = mesh.matrix;
  const normalMatrix = new Matrix3().getNormalMatrix(matrix);
  const point = new Vector3();
  const positions = new Float32Array(position.count * 3);
  const normals = new Float32Array(position.count * 3);
  for (let index = 0; index < position.count; index += 1) {
    point.fromBufferAttribute(position, index).applyMatrix4(matrix);
    positions.set([point.x, point.y, point.z * FLAKE_DEPTH], index * 3);
    point.fromBufferAttribute(normal, index).applyMatrix3(normalMatrix);
    point.z /= FLAKE_DEPTH;
    point.normalize();
    normals.set([point.x, point.y, point.z], index * 3);
  }
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  const index = source.getIndex();
  if (index !== null) {
    geometry.setIndex(new BufferAttribute(Uint32Array.from(index.array), 1));
  }
  return geometry;
};

export const createConfettiBurst = (parts: ExplodeRig): ConfettiBurst => {
  const group = new Group();
  group.name = 'confetti-burst';
  group.visible = false;
  const swarm = createSwarmMaterial('confetti');
  const random = seeded(2627);
  const shapes = parts.pivots
    .filter((part) => part.plan.group === 'confetti')
    .flatMap((part) =>
      part.pivot.children.flatMap((child) => (child instanceof Mesh ? [child] : [])),
    )
    .flatMap((mesh) => {
      const baked = bakedOf(mesh);
      return baked === null ? [] : [baked];
    });
  const perShape = Math.ceil(CONFETTI_PIECES / Math.max(1, shapes.length));
  for (const geometry of shapes) {
    const orbit = new Float32Array(perShape * 4);
    const look = new Float32Array(perShape * 4);
    for (let index = 0; index < perShape; index += 1) {
      const seed = random();
      orbit.set(
        [
          (random() * 2 - 1) * SPREAD_X,
          START_LOW + random() * (START_HIGH - START_LOW),
          (random() * 2 - 1) * SPREAD_Z,
          random() < WHITE_SHARE ? 1 : 0,
        ],
        index * 4,
      );
      look.set([CONFETTI_SCALE * (0.9 + random() * 0.2), 1.4 + random() * 2.8, seed, 0], index * 4);
    }
    geometry.setAttribute('aOrbit', new InstancedBufferAttribute(orbit, 4));
    geometry.setAttribute('aLook', new InstancedBufferAttribute(look, 4));
    geometry.instanceCount = perShape;
    const mesh = new Mesh(geometry, swarm.material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    group.add(mesh);
  }

  return {
    group,
    swarm,
    dispose: () => {
      for (const child of group.children) {
        if (child instanceof Mesh) {
          child.geometry.dispose();
        }
      }
      swarm.material.dispose();
    },
  };
};
