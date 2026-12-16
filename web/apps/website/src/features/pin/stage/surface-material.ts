import type { Plane } from 'three';
import { DoubleSide, MeshStandardMaterial } from 'three';
import type { SurfaceLook } from './surfaces';
import type { UberSharedUniforms, UberUniforms } from './uber-chunk';
import { createUberUniforms, installUberChunk, setLook } from './uber-chunk';

export interface SurfaceMaterial {
  material: MeshStandardMaterial;
  uniforms: UberUniforms;
  setLook: (from: SurfaceLook, to: SurfaceLook, mix: number) => void;
}

export const SURFACE_PROGRAM_KEY = 'pin-uber-surface';

export const createSurfaceMaterial = (
  shared: UberSharedUniforms,
  clip: Plane,
  look: SurfaceLook,
): SurfaceMaterial => {
  const material = new MeshStandardMaterial({ side: DoubleSide });
  material.clippingPlanes = [clip];
  const uniforms = createUberUniforms();
  setLook(uniforms, look, look, 0);
  installUberChunk(material, SURFACE_PROGRAM_KEY, uniforms, shared);

  return {
    material,
    uniforms,
    setLook: (from, to, mix) => {
      setLook(uniforms, from, to, mix);
    },
  };
};
