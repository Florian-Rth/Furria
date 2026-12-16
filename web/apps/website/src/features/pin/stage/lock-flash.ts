import type { PerspectiveCamera, Vector3 } from 'three';
import { Color, Group, Mesh, PlaneGeometry } from 'three';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';

export interface LockFlash {
  group: Group;
  star: (
    index: number,
    at: Vector3,
    amount: number,
    camera: PerspectiveCamera,
    pixel: number,
  ) => void;
  ring: (
    at: Vector3,
    progress: number,
    radius: number,
    camera: PerspectiveCamera,
    pixel: number,
  ) => void;
  hide: () => void;
  dispose: () => void;
}

const STAR_PX = 72;
const RING_LINE_PX = 2.5;
const RING_SPREAD_SECONDS = 0.5;
const STAR_COLOR = new Color(1.25, 1.02, 0.66);
const RING_COLOR = new Color(1.1, 0.86, 0.5);

interface Star {
  mesh: Mesh;
  glow: GlowMaterial;
}

export const RING_SECONDS = RING_SPREAD_SECONDS;

export const createLockFlash = (count: number): LockFlash => {
  const group = new Group();
  group.name = 'lock-flash';
  group.visible = false;
  const geometry = new PlaneGeometry(1, 1);
  const stars: Star[] = Array.from({ length: count }, () => {
    const glow = createGlowMaterial('star', STAR_COLOR.clone());
    glow.material.depthTest = false;
    const mesh = new Mesh(geometry, glow.material);
    mesh.renderOrder = 10;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, glow };
  });
  const ringGlow = createGlowMaterial('ring', RING_COLOR.clone(), 0.01);
  ringGlow.material.depthTest = false;
  const ringMesh = new Mesh(geometry, ringGlow.material);
  ringMesh.renderOrder = 10;
  ringMesh.visible = false;
  group.add(ringMesh);

  const hide = (): void => {
    for (const star of stars) {
      star.mesh.visible = false;
    }
    ringMesh.visible = false;
  };

  return {
    group,
    star: (index, at, amount, camera, pixel) => {
      const star = stars[index];
      if (star === undefined) {
        return;
      }
      const on = amount > 0.004;
      star.mesh.visible = on;
      if (!on) {
        return;
      }
      star.mesh.position.copy(at);
      star.mesh.quaternion.copy(camera.quaternion);
      star.mesh.rotateZ(0.12 * index);
      star.mesh.scale.setScalar(STAR_PX * pixel * (0.45 + 0.55 * amount));
      star.glow.uniforms.uOpacity.value = amount;
    },
    ring: (at, progress, radius, camera, pixel) => {
      const on = progress > 0 && progress < 1;
      ringMesh.visible = on;
      if (!on) {
        return;
      }
      const grown = 1 - (1 - progress) ** 3;
      const half = Math.max(pixel * 4, (radius * grown) / 0.8);
      ringMesh.position.copy(at);
      ringMesh.quaternion.copy(camera.quaternion);
      ringMesh.scale.setScalar(half * 2);
      ringGlow.uniforms.uSoft.value = (RING_LINE_PX * pixel) / half;
      ringGlow.uniforms.uOpacity.value = 0.85 * (1 - progress * progress);
    },
    hide,
    dispose: () => {
      geometry.dispose();
      for (const star of stars) {
        star.glow.material.dispose();
      }
      ringGlow.material.dispose();
    },
  };
};
