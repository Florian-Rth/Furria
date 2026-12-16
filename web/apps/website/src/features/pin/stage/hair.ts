import type { Plane } from 'three';
import { Color, CylinderGeometry, Group, Mesh, PlaneGeometry } from 'three';
import { clamp01, easeOutCubic, lerp } from '../engine/easing';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export const HAIR_RADIUS = 7;
const HAIR_LENGTH = 420;
const DOT_COUNT = 4;
const DOT_SCALE = 1.22;
const DOT_CORE = 0.8;
const DOT_START = 0.35;
const LIGHT_POINT = new Color(0.62, 0.5, 1.15).multiplyScalar(1.05);
const PRIMARY_SHINE = new Color(0.62, 0.6, 0.57);
const SECONDARY_SHINE = new Color(0.2, 0.12, 0.06);

export interface HairMacro {
  group: Group;
  material: SurfaceMaterial;
  setDots: (first: number, rest: number, glow: number) => void;
  setShine: (cameraY: number) => void;
  dispose: () => void;
}

export const createHairMacro = (shared: UberSharedUniforms, clip: Plane): HairMacro => {
  const group = new Group();
  group.name = 'hair-macro';
  const material = createSurfaceMaterial(shared, clip, SURFACES.hair);
  const u = material.uniforms;
  const geometry = new CylinderGeometry(HAIR_RADIUS, HAIR_RADIUS, HAIR_LENGTH, 128, 1, true);
  geometry.rotateZ(Math.PI / 2);
  const hair = new Mesh(geometry, material.material);
  group.add(hair);
  const side = (2 * HAIR_RADIUS) / DOT_COUNT;
  const dotGeometry = new PlaneGeometry(side * DOT_SCALE, side * DOT_SCALE);
  const dots: { mesh: Mesh; glow: GlowMaterial }[] = [];
  for (let index = 0; index < DOT_COUNT; index += 1) {
    const glow = createGlowMaterial('square', LIGHT_POINT.clone(), DOT_CORE);
    const mesh = new Mesh(dotGeometry, glow.material);
    mesh.position.set(0, -HAIR_RADIUS + side * (index + 0.5), 0);
    mesh.renderOrder = 3;
    glow.material.depthTest = false;
    group.add(mesh);
    dots.push({ mesh, glow });
  }

  const applyLook = (): void => {
    u.uLayerAmp.value = 0.05;
    u.uLayerH.value = 1.1;
    u.uLayerAxis.value.set(0.985, 0.17, 0).normalize();
    u.uLayerNoise.value = 0.2;
    u.uRimAmount.value = 0.32;
    u.uRimColor.value.setRGB(0.6, 0.42, 0.28);
    u.uSweepDir.value.set(0, 1, 0);
    u.uSweepWidth.value = 0.45;
    u.uSweepAmount.value = 1;
    u.uSweepColor.value.copy(PRIMARY_SHINE);
    u.uSliceOn.value = 1;
    u.uSliceWidth.value = 1.6;
    u.uSliceColor.value.copy(SECONDARY_SHINE);
  };
  applyLook();

  return {
    group,
    material,
    setDots: (first, rest, glow) => {
      dots.forEach((dot, index) => {
        const local = index === 0 ? first : clamp01(rest * (DOT_COUNT - 1) - (index - 1));
        const grown = local > 0 ? lerp(DOT_START, 1, easeOutCubic(clamp01(local))) : 0;
        dot.mesh.visible = grown > 0.001;
        dot.mesh.scale.setScalar(Math.max(0.001, grown));
        dot.glow.uniforms.uOpacity.value = glow;
      });
    },
    setShine: (cameraY) => {
      applyLook();
      const primary = HAIR_RADIUS * 0.62 + cameraY * 0.02;
      u.uSweepPos.value = primary;
      u.uSliceNormal.value.set(0, 1, 0);
      u.uSliceConstant.value = -(group.position.y + primary - 2.6);
    },
    dispose: () => {
      geometry.dispose();
      dotGeometry.dispose();
      material.material.dispose();
      for (const dot of dots) {
        dot.glow.material.dispose();
      }
    },
  };
};
