import type { Object3D } from 'three';
import { Box3, Matrix4, Mesh, Quaternion, Vector3 } from 'three';

export type KnollAxis = 'keep' | 'horizontal' | 'vertical';

export interface KnollPose {
  turn: Quaternion;
  size: Vector3;
}

const SAMPLE_LIMIT = 600;
const JACOBI_SWEEPS = 12;
const FORWARD = new Vector3(0, 0, 1);

const pointsOf = (holder: Object3D): Vector3[] => {
  const points: Vector3[] = [];
  holder.updateMatrixWorld(true);
  const toHolder = new Matrix4().copy(holder.matrixWorld).invert();
  const local = new Matrix4();
  holder.traverse((node) => {
    if (!(node instanceof Mesh)) {
      return;
    }
    const position = node.geometry.getAttribute('position');
    if (position === undefined) {
      return;
    }
    local.multiplyMatrices(toHolder, node.matrixWorld);
    const stride = Math.max(1, Math.floor(position.count / SAMPLE_LIMIT));
    for (let index = 0; index < position.count; index += stride) {
      points.push(new Vector3().fromBufferAttribute(position, index).applyMatrix4(local));
    }
  });
  return points;
};

const covarianceOf = (points: readonly Vector3[]): number[][] => {
  const mean = new Vector3();
  for (const point of points) {
    mean.add(point);
  }
  mean.divideScalar(Math.max(1, points.length));
  const c = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const point of points) {
    const d = [point.x - mean.x, point.y - mean.y, point.z - mean.z];
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const line = c[row];
        if (line !== undefined) {
          line[column] = (line[column] ?? 0) + (d[row] ?? 0) * (d[column] ?? 0);
        }
      }
    }
  }
  return c;
};

const entry = (matrix: number[][], row: number, column: number): number =>
  matrix[row]?.[column] ?? 0;

const setEntry = (matrix: number[][], row: number, column: number, value: number): void => {
  const line = matrix[row];
  if (line !== undefined) {
    line[column] = value;
  }
};

const rotatePlane = (
  a: number[][],
  v: number[][],
  p: number,
  q: number,
  c: number,
  s: number,
): void => {
  for (let k = 0; k < 3; k += 1) {
    const akp = entry(a, k, p);
    const akq = entry(a, k, q);
    setEntry(a, k, p, c * akp - s * akq);
    setEntry(a, k, q, s * akp + c * akq);
  }
  for (let k = 0; k < 3; k += 1) {
    const apk = entry(a, p, k);
    const aqk = entry(a, q, k);
    setEntry(a, p, k, c * apk - s * aqk);
    setEntry(a, q, k, s * apk + c * aqk);
  }
  for (let k = 0; k < 3; k += 1) {
    const vkp = entry(v, k, p);
    const vkq = entry(v, k, q);
    setEntry(v, k, p, c * vkp - s * vkq);
    setEntry(v, k, q, s * vkp + c * vkq);
  }
};

const principalAxesOf = (points: readonly Vector3[]): Vector3[] => {
  const a = covarianceOf(points);
  const v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (let sweep = 0; sweep < JACOBI_SWEEPS; sweep += 1) {
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ] as const) {
      const apq = entry(a, p, q);
      if (Math.abs(apq) < 1e-12) {
        continue;
      }
      const theta = (entry(a, q, q) - entry(a, p, p)) / (2 * apq);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1);
      rotatePlane(a, v, p, q, c, t * c);
    }
  }
  return [0, 1, 2]
    .map((index) => ({
      value: entry(a, index, index),
      axis: new Vector3(entry(v, 0, index), entry(v, 1, index), entry(v, 2, index)).normalize(),
    }))
    .sort((left, right) => right.value - left.value)
    .map((entry) => entry.axis);
};

const alignOf = (points: readonly Vector3[], axis: KnollAxis): Quaternion => {
  if (axis === 'keep' || points.length < 4) {
    return new Quaternion();
  }
  const [long = new Vector3(1, 0, 0), , thin = new Vector3(0, 0, 1)] = principalAxesOf(points);
  if (thin.dot(FORWARD) < 0) {
    thin.negate();
  }
  if (long.x < 0) {
    long.negate();
  }
  const side = new Vector3().crossVectors(thin, long).normalize();
  const along = new Vector3().crossVectors(side, thin).normalize();
  const basis =
    axis === 'horizontal'
      ? new Matrix4().makeBasis(along, side, thin)
      : new Matrix4().makeBasis(side.clone().negate(), along, thin);
  const turn = new Quaternion().setFromRotationMatrix(basis).invert();
  const box = new Box3();
  const mean = new Vector3();
  const turned = new Vector3();
  for (const point of points) {
    turned.copy(point).applyQuaternion(turn);
    box.expandByPoint(turned);
    mean.add(turned);
  }
  mean.divideScalar(points.length);
  const centre = box.getCenter(new Vector3());
  const bow = axis === 'horizontal' ? mean.y - centre.y : centre.x - mean.x;
  if (bow < 0) {
    turn.premultiply(new Quaternion().setFromAxisAngle(FORWARD, Math.PI));
  }
  return turn;
};

export const knollPoseOf = (holder: Object3D, axis: KnollAxis, tilt: number): KnollPose => {
  const points = pointsOf(holder);
  const turn = alignOf(points, axis).premultiply(
    new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tilt),
  );
  const box = new Box3();
  const turned = new Vector3();
  for (const point of points) {
    box.expandByPoint(turned.copy(point).applyQuaternion(turn));
  }
  const size = points.length > 0 ? box.getSize(new Vector3()) : new Vector3(1, 1, 1);
  return { turn, size };
};
