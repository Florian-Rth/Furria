import type { Plane } from 'three';
import { Color, DoubleSide, MeshPhysicalMaterial } from 'three';
import type { SurfaceLook } from './surfaces';
import { ENAMEL_RED_SRGB, ENAMEL_WHITE_SRGB, WHITE_FILL_ORDERS } from './surfaces';
import type { UberSharedUniforms, UberUniforms } from './uber-chunk';
import { createUberUniforms, installUberChunk, setLook } from './uber-chunk';

export interface EnamelMaterial {
  material: MeshPhysicalMaterial;
  uniforms: UberUniforms;
  fillOrder: number;
}

export const ENAMEL_PROGRAM_KEY = 'pin-uber-enamel';

export const ENAMEL_CLEARCOAT_ENV = 0.45;

const linearOf = (hex: string): readonly [number, number, number] => {
  const color = new Color(hex);
  return [color.r, color.g, color.b];
};

export const enamelLookOf = (fillOrder: number): SurfaceLook =>
  WHITE_FILL_ORDERS.has(fillOrder)
    ? { color: linearOf(ENAMEL_WHITE_SRGB), metalness: 0, roughness: 0.4, envIntensity: 1 }
    : { color: linearOf(ENAMEL_RED_SRGB), metalness: 0, roughness: 0.38, envIntensity: 1 };

export const createEnamelMaterial = (
  shared: UberSharedUniforms,
  clip: Plane,
  fillOrder: number,
): EnamelMaterial => {
  const material = new MeshPhysicalMaterial({
    side: DoubleSide,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    transparent: true,
    forceSinglePass: true,
  });
  material.clippingPlanes = [clip];
  const uniforms = createUberUniforms();
  const look = enamelLookOf(fillOrder);
  setLook(uniforms, look, look, 0);
  uniforms.uClearcoatEnv.value = ENAMEL_CLEARCOAT_ENV;
  installUberChunk(material, ENAMEL_PROGRAM_KEY, uniforms, shared);
  return { material, uniforms, fillOrder };
};
