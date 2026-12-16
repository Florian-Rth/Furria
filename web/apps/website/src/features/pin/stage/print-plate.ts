import type { BufferGeometry, Matrix4 as Matrix4Type, Mesh, Object3D, Plane } from 'three';
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  Mesh as ThreeMesh,
  Vector3,
} from 'three';
import type { Vec3 } from '../engine/vec';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';
import { meshNamed } from './model-props';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms, UberUniforms } from './uber-chunk';

export const PLATE_COLUMNS = 7;
export const PLATE_ROWS = 2;
export const PLATE_PITCH_X = 32;
export const PLATE_PITCH_Z = 30;
export const HERO_SLOT = { column: 3, row: 0 } as const;
export const FAILED_SLOT = { column: 4, row: 1 } as const;
export const PLATE_GAP = 3.2;
const PLATE_FRONT = 7;
export const PLATE_THICKNESS = 1.4;
export const PLATE_WIDTH = PLATE_COLUMNS * PLATE_PITCH_X + 24;
export const PLATE_DEPTH = PLATE_ROWS * PLATE_PITCH_Z + 4;
const CARPET_COUNT = 34;
const HANDLE_SUPPORTS = 5;
const SUPPORT_SLOTS = PLATE_COLUMNS * PLATE_ROWS * (CARPET_COUNT + HANDLE_SUPPORTS);
const SHEET_WIDTH = 150;
const SHEET_FIELD_WIDTH = 80;
const SHEET_DEPTH = 56;
const SHEET_EDGE = new Color(0.86, 0.74, 1.5).multiplyScalar(2.4);
const SHEET_FIELD = new Color(0.42, 0.3, 0.95);
const BLOOM_LIGHT = new Color(1, 0.82, 1.6);
const BLINK_WHITE = new Color(2.6, 2.6, 2.8);
const PLATE_GLOW = new Color(0.05, 0.035, 0.1);
const FALL_MM = 150;
const CLOSE_DEPTH = 0.34;

export interface PlateFrame {
  pinMatrix: Matrix4Type;
  top: number;
  plane: number;
  overview: number;
  blink: number;
  fall: number;
  showSheet: boolean;
  sheetGlow: number;
  bloomX: number;
  bloomWidth: number;
}

export interface PrintPlate {
  group: Group;
  plateMaterial: SurfaceMaterial;
  supportMaterial: SurfaceMaterial;
  broomMaterial: SurfaceMaterial;
  failedMaterial: SurfaceMaterial;
  attachLod: (lod: Object3D) => void;
  prepareAnchors: (metal: Mesh, rotation: Vec3) => void;
  hasAnchors: () => boolean;
  update: (frame: PlateFrame) => void;
  dispose: () => void;
}

const slotOffset = (column: number, row: number, into: Vector3): Vector3 =>
  into.set((column - HERO_SLOT.column) * PLATE_PITCH_X, 0, -row * PLATE_PITCH_Z);

const isHero = (column: number, row: number): boolean =>
  column === HERO_SLOT.column && row === HERO_SLOT.row;

const isFailed = (column: number, row: number): boolean =>
  column === FAILED_SLOT.column && row === FAILED_SLOT.row;

const pickAnchors = (metal: Mesh, rotation: Vec3): Vector3[] => {
  const positions = metal.geometry.getAttribute('position');
  const turn = new Matrix4().makeRotationFromEuler(
    new Euler(rotation[0], rotation[1], rotation[2]),
  );
  const pin = new Vector3();
  const turned = new Vector3();
  let top = Number.NEGATIVE_INFINITY;
  const points: { pin: Vector3; up: number }[] = [];
  const stride = Math.max(1, Math.floor(positions.count / 6000));
  for (let index = 0; index < positions.count; index += stride) {
    pin
      .set(positions.getX(index), positions.getY(index), positions.getZ(index))
      .applyMatrix4(metal.matrix);
    turned.copy(pin).applyMatrix4(turn);
    top = Math.max(top, turned.y);
    points.push({ pin: pin.clone(), up: turned.y });
  }
  const carpetBand = points.filter((point) => point.up > top - 6 && point.pin.x > 8);
  carpetBand.sort((a, b) => a.pin.y - b.pin.y || a.pin.x - b.pin.x);
  const anchors: Vector3[] = [];
  for (let index = 0; index < CARPET_COUNT && carpetBand.length > 0; index += 1) {
    const pick = carpetBand[Math.floor(((index + 0.5) / CARPET_COUNT) * carpetBand.length)];
    if (pick !== undefined) {
      anchors.push(pick.pin);
    }
  }
  for (let index = 0; index < HANDLE_SUPPORTS; index += 1) {
    const from = -20 + index * 3.4;
    const slice = points.filter((point) => point.pin.x > from && point.pin.x < from + 1.4);
    const best = slice.reduce<{ pin: Vector3; up: number } | null>(
      (winner, point) => (winner === null || point.up > winner.up ? point : winner),
      null,
    );
    if (best !== null) {
      anchors.push(best.pin);
    }
  }
  return anchors;
};

export const createPrintPlate = (shared: UberSharedUniforms, clip: Plane): PrintPlate => {
  const group = new Group();
  group.name = 'print-plate';
  const plateMaterial = createSurfaceMaterial(shared, clip, SURFACES.printPlate);
  const supportMaterial = createSurfaceMaterial(shared, clip, SURFACES.printedGrey);
  const broomMaterial = createSurfaceMaterial(shared, clip, SURFACES.printedGrey);
  const failedMaterial = createSurfaceMaterial(shared, clip, SURFACES.printedGrey);
  const plate = new ThreeMesh(
    new BoxGeometry(PLATE_WIDTH, PLATE_THICKNESS, PLATE_DEPTH),
    plateMaterial.material,
  );
  const supportGeometry = new CylinderGeometry(0.3, 0.11, 1, 6, 1);
  supportGeometry.translate(0, 0.5, 0);
  const supports = new InstancedMesh(supportGeometry, supportMaterial.material, SUPPORT_SLOTS);
  supports.frustumCulled = false;
  const sheetEdge: GlowMaterial = createGlowMaterial('band', SHEET_EDGE.clone(), 0.12);
  const sheetEdgeMesh = new ThreeMesh(new PlaneGeometry(SHEET_WIDTH, 0.7), sheetEdge.material);
  sheetEdgeMesh.renderOrder = 4;
  const sheetField: GlowMaterial = createGlowMaterial('radial', SHEET_FIELD.clone());
  const sheetFieldMesh = new ThreeMesh(
    new PlaneGeometry(SHEET_FIELD_WIDTH, SHEET_DEPTH),
    sheetField.material,
  );
  sheetFieldMesh.rotation.x = -Math.PI / 2;
  sheetFieldMesh.renderOrder = 3;
  const bloom: GlowMaterial = createGlowMaterial('radial', BLOOM_LIGHT.clone());
  const bloomMesh = new ThreeMesh(new PlaneGeometry(1, 1), bloom.material);
  bloomMesh.renderOrder = 5;
  group.add(plate, supports, sheetFieldMesh, sheetEdgeMesh, bloomMesh);
  let brooms: InstancedMesh | null = null;
  let failed: ThreeMesh | null = null;
  let lodNode: Matrix4 | null = null;
  let anchors: Vector3[] | null = null;
  const world = new Vector3();
  const offset = new Vector3();
  const scale = new Vector3();
  const matrix = new Matrix4();
  const shift = new Matrix4();
  const spin = new Quaternion();
  const turnMatrix = new Matrix4();
  const noTurn = new Quaternion();
  const centre = new Vector3();
  const axis = new Vector3(0.3, 0.2, 1).normalize();

  const writeSupports = (frame: PlateFrame, plateBottom: number): void => {
    if (anchors === null) {
      supports.count = 0;
      return;
    }
    let cursor = 0;
    for (let row = 0; row < PLATE_ROWS; row += 1) {
      for (let column = 0; column < PLATE_COLUMNS; column += 1) {
        const visibleSlot = isHero(column, row) || frame.overview > 0;
        if (!visibleSlot) {
          continue;
        }
        slotOffset(column, row, offset);
        for (const anchor of anchors) {
          world.copy(anchor).applyMatrix4(frame.pinMatrix).add(offset);
          scale.set(1, Math.max(0.05, plateBottom - world.y), 1);
          matrix.compose(world, noTurn, scale);
          supports.setMatrixAt(cursor, matrix);
          cursor += 1;
        }
      }
    }
    supports.count = cursor;
    supports.instanceMatrix.needsUpdate = true;
  };

  const writeBrooms = (frame: PlateFrame): void => {
    if (brooms === null || lodNode === null) {
      return;
    }
    let cursor = 0;
    for (let row = 0; row < PLATE_ROWS; row += 1) {
      for (let column = 0; column < PLATE_COLUMNS; column += 1) {
        if (isHero(column, row) || isFailed(column, row)) {
          continue;
        }
        slotOffset(column, row, offset);
        matrix.multiplyMatrices(frame.pinMatrix, lodNode);
        shift.makeTranslation(offset.x, offset.y, offset.z);
        matrix.premultiply(shift);
        brooms.setMatrixAt(cursor, matrix);
        cursor += 1;
      }
    }
    brooms.count = cursor;
    brooms.instanceMatrix.needsUpdate = true;
  };

  const placeFailed = (frame: PlateFrame): void => {
    if (failed === null || lodNode === null) {
      return;
    }
    const drop = frame.fall * frame.fall;
    slotOffset(FAILED_SLOT.column, FAILED_SLOT.row, offset);
    matrix.multiplyMatrices(frame.pinMatrix, lodNode);
    centre.setFromMatrixPosition(frame.pinMatrix);
    spin.setFromAxisAngle(axis, 2.2 * drop);
    shift.makeTranslation(-centre.x, -centre.y, -centre.z);
    matrix.premultiply(shift);
    matrix.premultiply(turnMatrix.makeRotationFromQuaternion(spin));
    shift.makeTranslation(
      centre.x + offset.x + 6 * drop,
      centre.y - FALL_MM * drop,
      centre.z + offset.z + 10 * drop,
    );
    matrix.premultiply(shift);
    matrix.decompose(failed.position, failed.quaternion, failed.scale);
    failed.visible = frame.overview > 0 && frame.fall < 1;
    const fade = 1 - frame.fall;
    const look = SURFACES.printedGrey;
    failedMaterial.setLook(
      look,
      {
        color: [look.color[0] * fade, look.color[1] * fade, look.color[2] * fade],
        metalness: look.metalness,
        roughness: look.roughness,
        envIntensity: look.envIntensity * fade,
      },
      Math.min(1, frame.fall * 1.4),
    );
    failedMaterial.uniforms.uPulse.value = frame.blink;
    failedMaterial.uniforms.uPulseColor.value.copy(BLINK_WHITE);
  };

  return {
    group,
    plateMaterial,
    supportMaterial,
    broomMaterial,
    failedMaterial,
    attachLod: (lod) => {
      if (brooms !== null) {
        return;
      }
      lod.updateMatrixWorld(true);
      const metal = meshNamed(lod, 'pin_metal', '06-lod');
      const geometry: BufferGeometry = metal.geometry;
      lodNode = metal.matrixWorld.clone();
      brooms = new InstancedMesh(geometry, broomMaterial.material, PLATE_COLUMNS * PLATE_ROWS);
      brooms.frustumCulled = false;
      brooms.count = 0;
      failed = new ThreeMesh(geometry, failedMaterial.material);
      failed.matrixAutoUpdate = true;
      failed.frustumCulled = false;
      failed.visible = false;
      group.add(brooms, failed);
    },
    prepareAnchors: (metal, rotation) => {
      anchors ??= pickAnchors(metal, rotation);
    },
    hasAnchors: () => anchors !== null,
    update: (frame) => {
      const plateBottom = frame.top + PLATE_GAP;
      const depth = CLOSE_DEPTH + (1 - CLOSE_DEPTH) * frame.overview;
      plate.scale.z = depth;
      plate.position.set(
        0,
        plateBottom + PLATE_THICKNESS / 2,
        PLATE_FRONT - (PLATE_DEPTH * depth) / 2,
      );
      writeSupports(frame, plateBottom);
      if (brooms !== null) {
        brooms.visible = frame.overview > 0;
        if (brooms.visible) {
          writeBrooms(frame);
        }
      }
      placeFailed(frame);
      sheetEdgeMesh.visible = frame.showSheet;
      sheetFieldMesh.visible = frame.showSheet;
      bloomMesh.visible = frame.showSheet && frame.bloomWidth > 0;
      sheetEdgeMesh.position.set(0, frame.plane, PLATE_FRONT + 4);
      sheetFieldMesh.position.set(frame.bloomX, frame.plane, 0);
      sheetEdge.uniforms.uOpacity.value = frame.sheetGlow;
      sheetField.uniforms.uOpacity.value = frame.sheetGlow * 0.26;
      bloomMesh.position.set(frame.bloomX, frame.plane, 4);
      bloomMesh.scale.set(frame.bloomWidth * 1.4, frame.bloomWidth * 0.55, 1);
      bloom.uniforms.uOpacity.value = frame.sheetGlow * 0.32;
      plateMaterial.uniforms.uPulse.value = frame.showSheet ? frame.sheetGlow : 0;
      plateMaterial.uniforms.uPulseColor.value.copy(PLATE_GLOW);
      plateMaterial.uniforms.uBrushed.value = 1;
    },
    dispose: () => {
      plate.geometry.dispose();
      supportGeometry.dispose();
      supports.dispose();
      brooms?.dispose();
      sheetEdgeMesh.geometry.dispose();
      sheetFieldMesh.geometry.dispose();
      bloomMesh.geometry.dispose();
      sheetEdge.material.dispose();
      sheetField.material.dispose();
      bloom.material.dispose();
      plateMaterial.material.dispose();
      supportMaterial.material.dispose();
      broomMaterial.material.dispose();
      failedMaterial.material.dispose();
    },
  };
};

export const setSlice = (uniforms: UberUniforms, plane: number, color: Color, cap: Color): void => {
  uniforms.uSliceOn.value = 1;
  uniforms.uSliceNormal.value.set(0, 1, 0);
  uniforms.uSliceConstant.value = -plane;
  uniforms.uSliceColor.value.copy(color);
  uniforms.uSliceWidth.value = 0.22;
  uniforms.uCapOn.value = 1;
  uniforms.uCapColor.value.copy(cap);
};
