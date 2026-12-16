import type { PinGrade } from '../pin-sections';
import type { Vec3 } from './vec';

export interface GradePreset {
  inner: Vec3;
  outer: Vec3;
  envTint: Vec3;
  floorGlow: Vec3;
}

export type GradeWeights = Readonly<Record<PinGrade, number>>;

export const GRADE_PRESETS: Record<PinGrade, GradePreset> = {
  neutral: {
    inner: [0.012, 0.012, 0.013],
    outer: [0, 0, 0],
    envTint: [1, 1, 1],
    floorGlow: [0.014, 0.012, 0.01],
  },
  cool: {
    inner: [0.009, 0.011, 0.015],
    outer: [0, 0, 0.004],
    envTint: [0.92, 0.96, 1],
    floorGlow: [0.009, 0.01, 0.012],
  },
  cold: {
    inner: [0.005, 0.007, 0.011],
    outer: [0, 0, 0.002],
    envTint: [0.85, 0.92, 1],
    floorGlow: [0.005, 0.0055, 0.006],
  },
  warm: {
    inner: [0.0155, 0.011, 0.007],
    outer: [0, 0, 0],
    envTint: [1, 0.95, 0.86],
    floorGlow: [0.018, 0.013, 0.008],
  },
};

export const gradeWeightsOf = (grade: PinGrade): GradeWeights => ({
  neutral: grade === 'neutral' ? 1 : 0,
  cool: grade === 'cool' ? 1 : 0,
  cold: grade === 'cold' ? 1 : 0,
  warm: grade === 'warm' ? 1 : 0,
});

const GRADES: readonly PinGrade[] = ['neutral', 'cool', 'cold', 'warm'];

export interface GradeMix {
  inner: [number, number, number];
  outer: [number, number, number];
  envTint: [number, number, number];
  floorGlow: [number, number, number];
}

export const createGradeMix = (): GradeMix => ({
  inner: [0, 0, 0],
  outer: [0, 0, 0],
  envTint: [0, 0, 0],
  floorGlow: [0, 0, 0],
});

const CHANNELS: readonly (keyof GradeMix)[] = ['inner', 'outer', 'envTint', 'floorGlow'];

export const mixGrade = (weights: GradeWeights, into: GradeMix): GradeMix => {
  let total = 0;
  for (const grade of GRADES) {
    total += weights[grade];
  }
  const scale = total > 0 ? 1 / total : 0;
  for (const channel of CHANNELS) {
    const target = into[channel];
    target[0] = 0;
    target[1] = 0;
    target[2] = 0;
    for (const grade of GRADES) {
      const value = GRADE_PRESETS[grade][channel];
      const weight = weights[grade] * scale;
      target[0] += value[0] * weight;
      target[1] += value[1] * weight;
      target[2] += value[2] * weight;
    }
  }
  return into;
};
