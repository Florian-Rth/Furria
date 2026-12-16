import type { Material, Plane, WebGLRenderer } from 'three';
import { Color, Group, InstancedMesh, Mesh, PlaneGeometry } from 'three';
import { createGhostMaterial } from './ghost-material';
import { createGlowMaterial } from './glow-material';
import { monumentAtlas } from './monument-atlas';
import { createFreeParticles } from './particles';
import { createPictureMaterial } from './picture-plane';
import { createSurfaceMaterial } from './surface-material';
import { SURFACES } from './surfaces';
import { createSwarmMaterial } from './swarm-material';
import type { UberSharedUniforms } from './uber-chunk';

export interface ProgramCatalog {
  group: Group;
  prepareTextures: (renderer: WebGLRenderer) => void;
  dispose: () => void;
}

export const createProgramCatalog = (shared: UberSharedUniforms, clip: Plane): ProgramCatalog => {
  const group = new Group();
  group.name = 'program-catalog';
  group.visible = false;
  const geometry = new PlaneGeometry(0.01, 0.01);
  const instanced = createSurfaceMaterial(shared, clip, SURFACES.printedGrey);
  const ghost = createGhostMaterial(shared, clip);
  const glow = createGlowMaterial('radial', new Color(0, 0, 0));
  const picture = createPictureMaterial();
  const particles = createFreeParticles('dust', 1, 1);
  const swarm = createSwarmMaterial('galaxy');
  const materials: Material[] = [
    instanced.material,
    ghost.material,
    glow.material,
    picture.material,
    swarm.material,
  ];
  group.add(
    new InstancedMesh(geometry, instanced.material, 1),
    new Mesh(geometry, ghost.material),
    new Mesh(geometry, glow.material),
    new Mesh(geometry, picture.material),
    new Mesh(geometry, swarm.material),
    particles.points,
  );

  return {
    group,
    prepareTextures: (renderer) => {
      const atlas = monumentAtlas();
      atlas.whenReady(() => renderer.initTexture(atlas.texture));
    },
    dispose: () => {
      geometry.dispose();
      for (const material of materials) {
        material.dispose();
      }
      particles.dispose();
    },
  };
};
