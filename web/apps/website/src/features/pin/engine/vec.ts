export type Vec3 = readonly [number, number, number];

export const ZERO3: Vec3 = [0, 0, 0];

export const addScaled3 = (into: number[], value: Vec3, weight: number): void => {
  into[0] = (into[0] ?? 0) + value[0] * weight;
  into[1] = (into[1] ?? 0) + value[1] * weight;
  into[2] = (into[2] ?? 0) + value[2] * weight;
};

export const toVec3 = (values: readonly number[]): Vec3 => [
  values[0] ?? 0,
  values[1] ?? 0,
  values[2] ?? 0,
];

export const lerp3 = (from: Vec3, to: Vec3, amount: number): Vec3 => [
  from[0] + (to[0] - from[0]) * amount,
  from[1] + (to[1] - from[1]) * amount,
  from[2] + (to[2] - from[2]) * amount,
];
