import type { Plane } from 'three';
import { BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from 'three';
import type { CutProfile } from './cut-section';
import { CUT_BINS } from './cut-section';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import type { SurfaceLook } from './surfaces';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

interface CutBand {
  outer: number;
  inner: number;
  look: SurfaceLook;
}

const darker = (look: SurfaceLook, factor: number): SurfaceLook => ({
  ...look,
  color: [look.color[0] * factor, look.color[1] * factor, look.color[2] * factor],
  roughness: Math.min(1, look.roughness + 0.15),
});

const CORE: SurfaceLook = { ...SURFACES.printedGrey, roughness: 0.62 };
const COPPER: SurfaceLook = { ...SURFACES.shinyCopper, roughness: 0.3 };
const NICKEL: SurfaceLook = { ...SURFACES.nickel, roughness: 0.26 };
const GOLD: SurfaceLook = { ...SURFACES.goldHero, roughness: 0.18 };

const BANDS: readonly CutBand[] = [
  { outer: 1, inner: 0.82, look: GOLD },
  { outer: 0.82, inner: 0.8, look: darker(NICKEL, 0.55) },
  { outer: 0.8, inner: 0.64, look: NICKEL },
  { outer: 0.64, inner: 0.62, look: darker(COPPER, 0.55) },
  { outer: 0.62, inner: 0.46, look: COPPER },
  { outer: 0.46, inner: 0.44, look: darker(CORE, 0.6) },
  { outer: 0.44, inner: 0, look: CORE },
];

const SELF_LIGHT = 0.5;
const ENV_LIFT = 1.8;

const FORWARD_MM = 0.05;
const RING = CUT_BINS + 1;

export interface CutFace {
  group: Group;
  place: (cutX: number, profile: CutProfile) => void;
  dispose: () => void;
}

const bandGeometry = (): BufferGeometry => {
  const geometry = new BufferGeometry();
  const positions = new Float32Array(RING * 2 * 3);
  const normals = new Float32Array(RING * 2 * 3);
  for (let vertex = 0; vertex < RING * 2; vertex += 1) {
    normals[vertex * 3] = -1;
  }
  const indices = new Uint16Array(CUT_BINS * 6);
  for (let bin = 0; bin < CUT_BINS; bin += 1) {
    const outer = bin * 2;
    indices.set([outer, outer + 2, outer + 1, outer + 1, outer + 2, outer + 3], bin * 6);
  }
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(RING * 2 * 2), 2));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.boundingSphere = new Sphere(new Vector3(), 1e4);
  return geometry;
};

export const createCutFace = (shared: UberSharedUniforms, clip: Plane): CutFace => {
  const group = new Group();
  group.name = 'cut-face';
  group.visible = false;
  const materials: SurfaceMaterial[] = [];
  const geometries: BufferGeometry[] = [];
  for (const band of BANDS) {
    const surface = createSurfaceMaterial(shared, clip, band.look);
    surface.uniforms.uPulse.value = SELF_LIGHT;
    surface.uniforms.uPulseColor.value.setRGB(
      band.look.color[0],
      band.look.color[1],
      band.look.color[2],
    );
    surface.uniforms.uEnvScale.value = band.look.envIntensity * ENV_LIFT;
    materials.push(surface);
    const geometry = bandGeometry();
    geometries.push(geometry);
    const mesh = new Mesh(geometry, surface.material);
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  return {
    group,
    place: (cutX, profile) => {
      const x = cutX - FORWARD_MM;
      for (let bandIndex = 0; bandIndex < BANDS.length; bandIndex += 1) {
        const band = BANDS[bandIndex];
        const geometry = geometries[bandIndex];
        if (band === undefined || geometry === undefined) {
          continue;
        }
        const attribute = geometry.getAttribute('position');
        const positions = attribute.array;
        for (let step = 0; step < RING; step += 1) {
          const bin = step % CUT_BINS;
          const angle = ((bin + 0.5) / CUT_BINS) * 2 * Math.PI - Math.PI;
          const radius = profile.radii[bin] ?? 0;
          const sin = Math.sin(angle);
          const cos = Math.cos(angle);
          const base = step * 6;
          positions[base] = x;
          positions[base + 1] = profile.centreY + sin * radius * band.outer;
          positions[base + 2] = profile.centreZ + cos * radius * band.outer;
          positions[base + 3] = x;
          positions[base + 4] = profile.centreY + sin * radius * band.inner;
          positions[base + 5] = profile.centreZ + cos * radius * band.inner;
        }
        attribute.needsUpdate = true;
      }
    },
    dispose: () => {
      for (const geometry of geometries) {
        geometry.dispose();
      }
      for (const surface of materials) {
        surface.material.dispose();
      }
    },
  };
};
