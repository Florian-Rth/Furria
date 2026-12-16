import type { Vec3 } from '../engine/vec';

export interface SurfaceLook {
  color: Vec3;
  metalness: number;
  roughness: number;
  envIntensity: number;
  grit?: number;
  mottle?: number;
  sparkle?: number;
}

export const SURFACES = {
  designClay: { color: [0.62, 0.6, 0.56], metalness: 0, roughness: 0.55, envIntensity: 1 },
  printedGrey: { color: [0.25, 0.27, 0.3], metalness: 0, roughness: 0.35, envIntensity: 1 },
  graphite: {
    color: [0.045, 0.046, 0.052],
    metalness: 0.45,
    roughness: 0.55,
    envIntensity: 1,
    mottle: 0.1,
  },
  copperPaint: {
    color: [0.34, 0.14, 0.07],
    metalness: 0.55,
    roughness: 0.72,
    envIntensity: 1,
    mottle: 0.05,
    sparkle: 1,
  },
  burnt: {
    color: [0.085, 0.04, 0.024],
    metalness: 0.4,
    roughness: 0.92,
    envIntensity: 1,
    grit: 1,
  },
  burntLight: {
    color: [0.15, 0.07, 0.04],
    metalness: 0.5,
    roughness: 0.82,
    envIntensity: 1,
    grit: 0.7,
  },
  blackNickel: {
    color: [0.13, 0.122, 0.15],
    metalness: 0.85,
    roughness: 0.45,
    envIntensity: 1.1,
    mottle: 0.12,
  },
  copperGrown: {
    color: [0.8, 0.42, 0.3],
    metalness: 1,
    roughness: 0.45,
    envIntensity: 1.1,
    mottle: 0.08,
  },
  shinyCopper: { color: [0.95, 0.6, 0.44], metalness: 1, roughness: 0.25, envIntensity: 1.1 },
  nickel: { color: [0.66, 0.609, 0.526], metalness: 1, roughness: 0.2, envIntensity: 1.1 },
  gold: { color: [1, 0.766, 0.336], metalness: 1, roughness: 0.16, envIntensity: 1.15 },
  goldHero: { color: [1, 0.766, 0.336], metalness: 1, roughness: 0.13, envIntensity: 1.15 },
  goldFlight: { color: [1, 0.766, 0.336], metalness: 1, roughness: 0.22, envIntensity: 1.15 },
  needleSteel: { color: [0.74, 0.74, 0.76], metalness: 1, roughness: 0.12, envIntensity: 1.6 },
  printPlate: { color: [0.62, 0.63, 0.66], metalness: 1, roughness: 0.3, envIntensity: 0.9 },
  hair: { color: [0.04, 0.03, 0.022], metalness: 0, roughness: 0.36, envIntensity: 1 },
  reinforcement: { color: [0.02, 0.05, 0.06], metalness: 0, roughness: 0.4, envIntensity: 0.4 },
  enamelRed: { color: [0.578, 0.0056, 0.0273], metalness: 0, roughness: 0.38, envIntensity: 1 },
  enamelWhite: { color: [0.888, 0.871, 0.823], metalness: 0, roughness: 0.4, envIntensity: 1 },
} as const satisfies Record<string, SurfaceLook>;

export type SurfaceId = keyof typeof SURFACES;

export const ENAMEL_RED_SRGB = '#C8102E';
export const ENAMEL_WHITE_SRGB = '#F2F0EA';
export const WHITE_FILL_ORDERS: ReadonlySet<number> = new Set([1, 4, 8, 10]);
