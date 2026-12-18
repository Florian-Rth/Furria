import type { Object3D } from 'three';
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  Quaternion,
  Vector3,
} from 'three';
import { clamp01, easeOutBack } from '../engine/easing';
import { PinAssetError } from './asset-loader';
import type { GlowMaterial } from './glow-material';
import { createShadeMaterial } from './glow-material';

export interface WorkbenchPart {
  pivot: Group;
  home: Vector3;
  axis: Vector3;
  tilt: number;
}

export interface Workbench {
  group: Group;
  shadows: Mesh;
  shade: GlowMaterial;
  bounds: Box3;
  parts: readonly WorkbenchPart[];
  setBuild: (progress: number) => number;
  dispose: () => void;
}

const PART_COUNT = 80;
const DROP_MM = 6;
const MAX_TILT = (25 * Math.PI) / 180;
const WINDOW = 0.22;
const LANDED = 0.62;
const OVERSHOOT = 1.3;
const SHADOW_SPREAD = 1.35;
const SHADOW_LIFT = 0.05;

const shadowGeometryOf = (boxes: readonly Box3[], floor: number): BufferGeometry => {
  const positions = new Float32Array(boxes.length * 12);
  const uvs = new Float32Array(boxes.length * 8);
  const indices = new Uint16Array(boxes.length * 6);
  const centre = new Vector3();
  const size = new Vector3();
  boxes.forEach((box, index) => {
    box.getCenter(centre);
    box.getSize(size);
    const halfX = (size.x * SHADOW_SPREAD) / 2 + 0.6;
    const halfY = (size.y * SHADOW_SPREAD) / 2 + 0.6;
    positions.set(
      [
        centre.x - halfX,
        centre.y - halfY,
        floor,
        centre.x + halfX,
        centre.y - halfY,
        floor,
        centre.x - halfX,
        centre.y + halfY,
        floor,
        centre.x + halfX,
        centre.y + halfY,
        floor,
      ],
      index * 12,
    );
    uvs.set([0, 0, 1, 0, 0, 1, 1, 1], index * 8);
    const base = index * 4;
    indices.set([base, base + 1, base + 2, base + 2, base + 1, base + 3], index * 6);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  geometry.setIndex(new BufferAttribute(indices, 1));
  return geometry;
};

const seeded = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

export const createWorkbench = (
  scene: Object3D,
  applyMaterial: (mesh: Mesh) => void,
): Workbench => {
  const source = scene.clone(true);
  source.updateMatrixWorld(true);
  const meshes: Mesh[] = [];
  source.traverse((node) => {
    if (node instanceof Mesh) {
      meshes.push(node);
    }
  });
  if (meshes.length !== PART_COUNT) {
    throw new PinAssetError('01', `expected ${PART_COUNT} parts, found ${meshes.length}`);
  }
  const group = new Group();
  group.name = 'workbench';
  const random = seeded(31);
  const sized = meshes.map((mesh) => {
    const box = new Box3().setFromObject(mesh);
    const size = box.getSize(new Vector3());
    return { mesh, box, volume: size.x * size.y * Math.max(size.z, 0.2) };
  });
  sized.sort((a, b) => b.volume - a.volume);
  const parts = sized.map(({ mesh, box }): WorkbenchPart => {
    const pivot = new Group();
    const home = box.getCenter(new Vector3());
    pivot.position.copy(home);
    group.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(mesh);
    applyMaterial(mesh);
    const axis = new Vector3(random() - 0.5, random() - 0.5, (random() - 0.5) * 0.4).normalize();
    return { pivot, home, axis, tilt: MAX_TILT * (0.4 + 0.6 * random()) };
  });
  const turn = new Quaternion();
  const bounds = new Box3();
  for (const { box } of sized) {
    bounds.union(box);
  }
  const shade = createShadeMaterial(new Color(0, 0, 0));
  shade.uniforms.uOpacity.value = 0.75;
  const shadows = new Mesh(
    shadowGeometryOf(
      sized.map(({ box }) => box),
      bounds.min.z + SHADOW_LIFT,
    ),
    shade.material,
  );
  shadows.renderOrder = 1.5;
  shadows.frustumCulled = false;
  group.add(shadows);

  return {
    group,
    shadows,
    shade,
    bounds,
    parts,
    dispose: () => {
      shadows.geometry.dispose();
      shade.material.dispose();
    },
    setBuild: (progress) => {
      let landed = 0;
      const span = 1 - WINDOW;
      parts.forEach((part, index) => {
        const start = (index / (parts.length - 1)) * span;
        const local = clamp01((progress - start) / WINDOW);
        const settle = local <= 0 ? 0 : easeOutBack(local, OVERSHOOT);
        const away = 1 - settle;
        part.pivot.visible = local > 0;
        part.pivot.position.set(part.home.x, part.home.y, part.home.z + DROP_MM * away);
        turn.setFromAxisAngle(part.axis, part.tilt * away);
        part.pivot.quaternion.copy(turn);
        if (local >= LANDED) {
          landed += 1;
        }
      });
      shadows.geometry.setDrawRange(0, landed * 6);
      return Math.max(1, landed);
    },
  };
};
