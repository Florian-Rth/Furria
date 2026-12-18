import type { Material, Plane, WebGLRenderer } from 'three';
import { Color, Group, InstancedMesh, Mesh, PlaneGeometry } from 'three';
import { createGlowMaterial } from './glow-material';
import type { ProgramCatalogExtras } from './program-catalog-extras';
import { createSurfaceMaterial } from './surface-material';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export interface ProgramCatalog {
  group: Group;
  ready: Promise<void>;
  prepareTextures: (renderer: WebGLRenderer) => void;
  dispose: () => void;
}

export const createProgramCatalog = (shared: UberSharedUniforms, clip: Plane): ProgramCatalog => {
  const group = new Group();
  group.name = 'program-catalog';
  group.visible = false;
  const geometry = new PlaneGeometry(0.01, 0.01);
  const instanced = createSurfaceMaterial(shared, clip, SURFACES.printedGrey);
  const glow = createGlowMaterial('radial', new Color(0, 0, 0));
  const materials: Material[] = [instanced.material, glow.material];
  group.add(new InstancedMesh(geometry, instanced.material, 1), new Mesh(geometry, glow.material));
  let extras: ProgramCatalogExtras | null = null;
  let disposed = false;
  let renderer: WebGLRenderer | null = null;
  const ready = import('./program-catalog-extras')
    .then(({ createProgramCatalogExtras }) => {
      if (disposed) {
        return;
      }
      extras = createProgramCatalogExtras(shared, clip, geometry);
      group.add(...extras.meshes);
      if (renderer !== null) {
        extras.prepareTextures(renderer);
      }
    })
    .catch(() => {});

  return {
    group,
    ready,
    prepareTextures: (next) => {
      renderer = next;
      extras?.prepareTextures(next);
    },
    dispose: () => {
      disposed = true;
      geometry.dispose();
      for (const material of materials) {
        material.dispose();
      }
      extras?.dispose();
    },
  };
};
