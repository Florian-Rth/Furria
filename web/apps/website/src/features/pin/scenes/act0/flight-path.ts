import { CatmullRomCurve3, Vector3 } from 'three';
import { clamp01 } from '../../engine/easing';
import type { Vec3 } from '../../engine/vec';

export interface FlightKey {
  at: number;
  eye: Vec3;
  look: Vec3;
  bank: number;
}

export interface FlightSample {
  eye: Vector3;
  look: Vector3;
  bank: number;
}

export interface FlightPath {
  sample: (progress: number) => FlightSample;
}

const vectorOf = (value: Vec3): Vector3 => new Vector3(value[0], value[1], value[2]);

export const createFlightPath = (keys: readonly FlightKey[]): FlightPath => {
  const eyes = new CatmullRomCurve3(
    keys.map((key) => vectorOf(key.eye)),
    false,
    'centripetal',
  );
  const looks = new CatmullRomCurve3(
    keys.map((key) => vectorOf(key.look)),
    false,
    'centripetal',
  );
  const segments = Math.max(1, keys.length - 1);
  const out: FlightSample = { eye: new Vector3(), look: new Vector3(), bank: 0 };

  const parameterOf = (progress: number): number => {
    for (let index = 0; index < keys.length - 1; index += 1) {
      const from = keys[index];
      const to = keys[index + 1];
      if (from !== undefined && to !== undefined && progress <= to.at) {
        const local = clamp01((progress - from.at) / (to.at - from.at));
        return (index + local) / segments;
      }
    }
    return 1;
  };

  const bankOf = (progress: number): number => {
    for (let index = 0; index < keys.length - 1; index += 1) {
      const from = keys[index];
      const to = keys[index + 1];
      if (from !== undefined && to !== undefined && progress <= to.at) {
        const local = clamp01((progress - from.at) / (to.at - from.at));
        const eased = local * local * (3 - 2 * local);
        return from.bank + (to.bank - from.bank) * eased;
      }
    }
    return keys[keys.length - 1]?.bank ?? 0;
  };

  return {
    sample: (progress) => {
      const u = parameterOf(progress);
      eyes.getPoint(u, out.eye);
      looks.getPoint(u, out.look);
      out.bank = bankOf(progress);
      return out;
    },
  };
};
