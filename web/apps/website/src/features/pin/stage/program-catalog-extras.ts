import type { Material, Object3D, Plane, PlaneGeometry, WebGLRenderer } from 'three';
import { Mesh } from 'three';
import { createGhostMaterial } from './ghost-material';
import { monumentAtlas } from './monument-atlas';
import { createFreeParticles } from './particles';
import { createPictureMaterial } from './picture-plane';
import { createSwarmMaterial } from './swarm-material';
import type { UberSharedUniforms } from './uber-chunk';

export interface ProgramCatalogExtras {
  meshes: readonly Object3D[];
  prepareTextures: (renderer: WebGLRenderer) => void;
  dispose: () => void;
}

export const createProgramCatalogExtras = (
  shared: UberSharedUniforms,
  clip: Plane,
  geometry: PlaneGeometry,
): ProgramCatalogExtras => {
  const ghost = createGhostMaterial(shared, clip);
  const picture = createPictureMaterial();
  const particles = createFreeParticles('dust', 1, 1);
  const swarm = createSwarmMaterial('galaxy');
  const materials: Material[] = [ghost.material, picture.material, swarm.material];

  return {
    meshes: [
      new Mesh(geometry, ghost.material),
      new Mesh(geometry, picture.material),
      new Mesh(geometry, swarm.material),
      particles.points,
    ],
    prepareTextures: (renderer) => {
      const atlas = monumentAtlas();
      atlas.whenReady(() => renderer.initTexture(atlas.texture));
    },
    dispose: () => {
      for (const material of materials) {
        material.dispose();
      }
      particles.dispose();
    },
  };
};
