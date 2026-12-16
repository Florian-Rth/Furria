import type { Matrix4 as Matrix4Type, Object3D, Plane } from 'three';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  Sphere,
  Vector3,
} from 'three';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';
import { meshNamed } from './model-props';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export const RACK_SLOTS = 16;
const MAX_WIRES = 24;
const WIRE_WIDTH = 0.22;
const WIRE_COLOR = new Color(0.2, 0.22, 0.25);
const RULE_COLOR = new Color(1.2, 0.92, 0.45);
const RULE_WIDTH = 0.7;
const FALL_MM = 170;
const FALL_SPIN = 1.6;

export interface RackSlot {
  offset: Vector3;
  fall: number;
  shown: boolean;
}

export interface WireSegment {
  from: Vector3;
  to: Vector3;
}

export interface BathRack {
  group: Group;
  material: SurfaceMaterial;
  attachLod: (lod: Object3D) => void;
  ready: () => boolean;
  update: (pinMatrix: Matrix4Type, slots: readonly RackSlot[]) => void;
  setWires: (segments: readonly WireSegment[], used: number, opacity: number) => void;
  setRule: (segments: readonly WireSegment[], used: number, opacity: number) => void;
  dispose: () => void;
}

export const fallOffset = (fall: number, into: Vector3): Vector3 =>
  into.set(5 * fall, -FALL_MM * fall * fall, 8 * fall);

interface LineQuads {
  mesh: Mesh;
  set: (segments: readonly WireSegment[], used: number, opacity: number) => void;
  dispose: () => void;
}

const createLineQuads = (color: Color, width: number, max: number, onTop: boolean): LineQuads => {
  const glow: GlowMaterial = createGlowMaterial('flat', color.clone());
  glow.material.depthTest = !onTop;
  const positions = new Float32Array(max * 4 * 3);
  const indices = new Uint16Array(max * 6);
  for (let line = 0; line < max; line += 1) {
    const base = line * 4;
    indices.set([base, base + 1, base + 2, base + 2, base + 1, base + 3], line * 6);
  }
  const geometry = new BufferGeometry();
  const attribute = new BufferAttribute(positions, 3);
  geometry.setAttribute('position', attribute);
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(max * 4 * 2), 2));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.boundingSphere = new Sphere(new Vector3(), 1e5);
  geometry.setDrawRange(0, 0);
  const mesh = new Mesh(geometry, glow.material);
  mesh.frustumCulled = false;
  mesh.renderOrder = onTop ? 9 : 2;
  const along = new Vector3();
  const side = new Vector3();
  return {
    mesh,
    set: (segments, used, opacity) => {
      let count = 0;
      for (const segment of segments) {
        if (count >= max || count >= used) {
          break;
        }
        along.subVectors(segment.to, segment.from);
        side
          .set(-along.y, along.x, 0)
          .normalize()
          .multiplyScalar(width / 2);
        const base = count * 12;
        positions[base] = segment.from.x - side.x;
        positions[base + 1] = segment.from.y - side.y;
        positions[base + 2] = segment.from.z;
        positions[base + 3] = segment.from.x + side.x;
        positions[base + 4] = segment.from.y + side.y;
        positions[base + 5] = segment.from.z;
        positions[base + 6] = segment.to.x - side.x;
        positions[base + 7] = segment.to.y - side.y;
        positions[base + 8] = segment.to.z;
        positions[base + 9] = segment.to.x + side.x;
        positions[base + 10] = segment.to.y + side.y;
        positions[base + 11] = segment.to.z;
        count += 1;
      }
      attribute.needsUpdate = true;
      geometry.setDrawRange(0, count * 6);
      glow.uniforms.uOpacity.value = opacity;
      mesh.visible = count > 0 && opacity > 0.002;
    },
    dispose: () => {
      geometry.dispose();
      glow.material.dispose();
    },
  };
};

export const createBathRack = (shared: UberSharedUniforms, clip: Plane): BathRack => {
  const group = new Group();
  group.name = 'bath-rack';
  const material = createSurfaceMaterial(shared, clip, SURFACES.graphite);
  material.uniforms.uInstanceLocal.value = 1;
  const wires = createLineQuads(WIRE_COLOR, WIRE_WIDTH, MAX_WIRES, false);
  const rule = createLineQuads(RULE_COLOR, RULE_WIDTH, 6, true);
  group.add(wires.mesh, rule.mesh);
  let brooms: InstancedMesh | null = null;
  let lodNode: Matrix4 | null = null;
  const matrix = new Matrix4();
  const shift = new Matrix4();
  const turn = new Matrix4();
  const spin = new Quaternion();
  const axis = new Vector3(0.4, 0.1, 1).normalize();
  const pinPosition = new Vector3();
  const fall = new Vector3();

  return {
    group,
    material,
    attachLod: (lod) => {
      if (brooms !== null) {
        return;
      }
      lod.updateMatrixWorld(true);
      const metal = meshNamed(lod, 'pin_metal', '06-lod');
      lodNode = metal.matrixWorld.clone();
      material.uniforms.uInstancePin.value.copy(lodNode);
      brooms = new InstancedMesh(metal.geometry, material.material, RACK_SLOTS);
      brooms.frustumCulled = false;
      brooms.count = 0;
      group.add(brooms);
    },
    ready: () => brooms !== null,
    update: (pinMatrix, slots) => {
      if (brooms === null || lodNode === null) {
        return;
      }
      pinPosition.setFromMatrixPosition(pinMatrix);
      let cursor = 0;
      for (const slot of slots) {
        if (!slot.shown || slot.fall >= 1 || cursor >= RACK_SLOTS) {
          continue;
        }
        fallOffset(slot.fall, fall);
        matrix.multiplyMatrices(pinMatrix, lodNode);
        matrix.premultiply(shift.makeTranslation(-pinPosition.x, -pinPosition.y, -pinPosition.z));
        spin.setFromAxisAngle(axis, FALL_SPIN * slot.fall * slot.fall);
        matrix.premultiply(turn.makeRotationFromQuaternion(spin));
        matrix.premultiply(
          shift.makeTranslation(
            pinPosition.x + slot.offset.x + fall.x,
            pinPosition.y + slot.offset.y + fall.y,
            pinPosition.z + slot.offset.z + fall.z,
          ),
        );
        brooms.setMatrixAt(cursor, matrix);
        cursor += 1;
      }
      brooms.count = cursor;
      brooms.instanceMatrix.needsUpdate = true;
    },
    setWires: wires.set,
    setRule: rule.set,
    dispose: () => {
      brooms?.dispose();
      wires.dispose();
      rule.dispose();
      material.material.dispose();
    },
  };
};
