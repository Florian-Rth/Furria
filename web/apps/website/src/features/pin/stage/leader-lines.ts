import type { PerspectiveCamera } from 'three';
import { type Color, Group, Matrix4, Mesh, PlaneGeometry, Vector3 } from 'three';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';

export interface LeaderLines {
  group: Group;
  draw: (
    index: number,
    from: Vector3,
    elbow: Vector3,
    to: Vector3,
    opacity: number,
    camera: PerspectiveCamera,
    pixel: number,
  ) => void;
  hide: (index: number) => void;
  hideAll: () => void;
  dispose: () => void;
}

const LINE_PX = 2.2;
const DOT_PX = 8;

interface Leader {
  line: Mesh;
  tail: Mesh;
  dot: Mesh;
  lineGlow: GlowMaterial;
  dotGlow: GlowMaterial;
}

export const createLeaderLines = (count: number, color: Color): LeaderLines => {
  const group = new Group();
  group.name = 'leader-lines';
  const geometry = new PlaneGeometry(1, 1);
  const leaders: Leader[] = Array.from({ length: count }, () => {
    const lineGlow = createGlowMaterial('band', color.clone(), 0.08);
    const dotGlow = createGlowMaterial('radial', color.clone().multiplyScalar(1.6));
    lineGlow.material.depthTest = false;
    dotGlow.material.depthTest = false;
    const line = new Mesh(geometry, lineGlow.material);
    const tail = new Mesh(geometry, lineGlow.material);
    const dot = new Mesh(geometry, dotGlow.material);
    for (const mesh of [line, tail, dot]) {
      mesh.renderOrder = 9;
      mesh.visible = false;
    }
    group.add(line, tail, dot);
    return { line, tail, dot, lineGlow, dotGlow };
  });
  const along = new Vector3();
  const toCamera = new Vector3();
  const across = new Vector3();
  const facing = new Vector3();
  const basis = new Matrix4();

  const segment = (
    mesh: Mesh,
    from: Vector3,
    to: Vector3,
    camera: PerspectiveCamera,
    pixel: number,
  ): boolean => {
    along.copy(to).sub(from);
    const length = along.length();
    if (length <= 1e-4) {
      return false;
    }
    along.divideScalar(length);
    toCamera.copy(camera.position).sub(from).normalize();
    across.crossVectors(toCamera, along).normalize();
    facing.crossVectors(along, across).normalize();
    basis.makeBasis(along, across, facing);
    mesh.quaternion.setFromRotationMatrix(basis);
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.scale.set(length + LINE_PX * pixel * 0.5, LINE_PX * pixel, 1);
    return true;
  };

  const hide = (index: number): void => {
    const leader = leaders[index];
    if (leader !== undefined) {
      leader.line.visible = false;
      leader.tail.visible = false;
      leader.dot.visible = false;
    }
  };

  return {
    group,
    draw: (index, from, elbow, to, opacity, camera, pixel) => {
      const leader = leaders[index];
      if (leader === undefined) {
        return;
      }
      if (opacity <= 0.002) {
        hide(index);
        return;
      }
      leader.line.visible = segment(leader.line, from, elbow, camera, pixel);
      leader.tail.visible = segment(leader.tail, elbow, to, camera, pixel);
      leader.dot.visible = true;
      leader.dot.position.copy(from);
      leader.dot.quaternion.copy(camera.quaternion);
      leader.dot.scale.setScalar(DOT_PX * pixel);
      leader.lineGlow.uniforms.uOpacity.value = opacity;
      leader.dotGlow.uniforms.uOpacity.value = opacity;
    },
    hide,
    hideAll: () => {
      for (let index = 0; index < leaders.length; index += 1) {
        hide(index);
      }
    },
    dispose: () => {
      geometry.dispose();
      for (const leader of leaders) {
        leader.lineGlow.material.dispose();
        leader.dotGlow.material.dispose();
      }
    },
  };
};
