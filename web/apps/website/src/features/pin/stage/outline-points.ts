import type { Box3, Mesh } from 'three';
import { Vector3 } from 'three';

const PLANAR_DIRECTIONS = 24;
const DEPTH_TILTS: readonly number[] = [-0.6, 0, 0.6];

const directionsOf = (): Vector3[] => {
  const directions: Vector3[] = [];
  for (let step = 0; step < PLANAR_DIRECTIONS; step += 1) {
    const angle = (step / PLANAR_DIRECTIONS) * Math.PI * 2;
    for (const tilt of DEPTH_TILTS) {
      directions.push(new Vector3(Math.cos(angle), Math.sin(angle), tilt).normalize());
    }
  }
  return directions;
};

export const boxCornersOf = (box: Box3): Vector3[] => {
  const points: Vector3[] = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        points.push(new Vector3(x, y, z));
      }
    }
  }
  return points;
};

export const outlinePointsOf = (mesh: Mesh): Vector3[] => {
  const positions = mesh.geometry.getAttribute('position');
  const directions = directionsOf();
  const best = directions.map(() => Number.NEGATIVE_INFINITY);
  const points = directions.map(() => new Vector3());
  const vertex = new Vector3();
  mesh.updateMatrixWorld(true);
  for (let index = 0; index < positions.count; index += 1) {
    vertex
      .set(positions.getX(index), positions.getY(index), positions.getZ(index))
      .applyMatrix4(mesh.matrixWorld);
    for (let slot = 0; slot < directions.length; slot += 1) {
      const direction = directions[slot];
      const reach = direction === undefined ? Number.NEGATIVE_INFINITY : vertex.dot(direction);
      if (reach > (best[slot] ?? Number.POSITIVE_INFINITY)) {
        best[slot] = reach;
        points[slot]?.copy(vertex);
      }
    }
  }
  return points;
};
