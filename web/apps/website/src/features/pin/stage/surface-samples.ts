import type { Mesh } from 'three';
import { Matrix3, Vector3 } from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

export interface SurfaceSamples {
  positions: Float32Array;
  normals: Float32Array;
  count: number;
}

export const SAMPLE_POOL = 600;

const pools = new WeakMap<Mesh, SurfaceSamples>();

const sampleSurface = (metal: Mesh, count: number): SurfaceSamples => {
  const sampler = new MeshSurfaceSampler(metal).build();
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const position = new Vector3();
  const normal = new Vector3();
  const normalMatrix = new Matrix3().getNormalMatrix(metal.matrix);
  for (let index = 0; index < count; index += 1) {
    sampler.sample(position, normal);
    position.applyMatrix4(metal.matrix);
    normal.applyMatrix3(normalMatrix).normalize();
    position.toArray(positions, index * 3);
    normal.toArray(normals, index * 3);
  }
  return { positions, normals, count };
};

export const surfaceSamplesOf = (metal: Mesh, count: number): SurfaceSamples => {
  let pool = pools.get(metal);
  if (pool === undefined) {
    pool = sampleSurface(metal, SAMPLE_POOL);
    pools.set(metal, pool);
  }
  if (count >= pool.count) {
    return pool;
  }
  return {
    positions: pool.positions.slice(0, count * 3),
    normals: pool.normals.slice(0, count * 3),
    count,
  };
};

export const tipsOf = (outline: readonly Vector3[], count: number, spacing: number): Vector3[] => {
  const sorted = [...outline].sort((a, b) => b.length() - a.length());
  const tips: Vector3[] = [];
  for (const point of sorted) {
    if (tips.length >= count) {
      break;
    }
    if (tips.every((tip) => tip.distanceTo(point) > spacing)) {
      tips.push(point.clone());
    }
  }
  return tips;
};
