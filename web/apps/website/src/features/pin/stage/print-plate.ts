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
export const PLATE_GAP = 3.2;
export const PLATE_FRONT = 7;
export const PLATE_THICKNESS = 1.4;
export const PLATE_WIDTH = PLATE_COLUMNS * PLATE_PITCH_X + 24;
export const PLATE_DEPTH = PLATE_ROWS * PLATE_PITCH_Z + 4;
const SLOTS = PLATE_COLUMNS * PLATE_ROWS;
const CARPET_COUNT = 34;
const HANDLE_SUPPORTS = 5;
const SUPPORT_SLOTS = SLOTS * (CARPET_COUNT + HANDLE_SUPPORTS);
const FOOTPRINT_LIGHT = new Color(0.78, 0.5, 1.8);
const FOOTPRINT_DEPTH = 16;

export interface PlateFrame {
  pinMatrix: Matrix4Type;
  top: number;
  glow: number;
  glowY: number;
  glowX: number;
  glowWidth: number;
}

export interface PrintPlate {
  group: Group;
  plateMaterial: SurfaceMaterial;
  supportMaterial: SurfaceMaterial;
  broomMaterial: SurfaceMaterial;
  attachLod: (lod: Object3D) => void;
  prepareAnchors: (metal: Mesh, rotation: Vec3) => void;
  hasAnchors: () => boolean;
  update: (frame: PlateFrame) => void;
  dispose: () => void;
}

export const slotOffset = (column: number, row: number, into: Vector3): Vector3 =>
  into.set((column - HERO_SLOT.column) * PLATE_PITCH_X, 0, -row * PLATE_PITCH_Z);

const isHero = (column: number, row: number): boolean =>
  column === HERO_SLOT.column && row === HERO_SLOT.row;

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
  const plate = new ThreeMesh(
    new BoxGeometry(PLATE_WIDTH, PLATE_THICKNESS, PLATE_DEPTH),
    plateMaterial.material,
  );
  const supportGeometry = new CylinderGeometry(0.3, 0.11, 1, 6, 1);
  supportGeometry.translate(0, 0.5, 0);
  const supports = new InstancedMesh(supportGeometry, supportMaterial.material, SUPPORT_SLOTS);
  supports.frustumCulled = false;
  const footprintGeometry = new PlaneGeometry(1, 1);
  footprintGeometry.rotateX(-Math.PI / 2);
  const footprints: { mesh: ThreeMesh; glow: GlowMaterial; offset: Vector3 }[] = [];
  for (let row = 0; row < PLATE_ROWS; row += 1) {
    for (let column = 0; column < PLATE_COLUMNS; column += 1) {
      const glow = createGlowMaterial('radial', FOOTPRINT_LIGHT.clone());
      const mesh = new ThreeMesh(footprintGeometry, glow.material);
      mesh.renderOrder = 4;
      footprints.push({ mesh, glow, offset: slotOffset(column, row, new Vector3()) });
      group.add(mesh);
    }
  }
  group.add(plate, supports);
  let brooms: InstancedMesh | null = null;
  let lodNode: Matrix4 | null = null;
  let anchors: Vector3[] | null = null;
  const world = new Vector3();
  const offset = new Vector3();
  const scale = new Vector3();
  const matrix = new Matrix4();
  const shift = new Matrix4();
  const noTurn = new Quaternion();

  const writeSupports = (frame: PlateFrame, plateBottom: number): void => {
    if (anchors === null) {
      supports.count = 0;
      return;
    }
    let cursor = 0;
    for (let row = 0; row < PLATE_ROWS; row += 1) {
      for (let column = 0; column < PLATE_COLUMNS; column += 1) {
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
        if (isHero(column, row)) {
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

  const writeFootprints = (frame: PlateFrame): void => {
    const lit = frame.glow > 0.002 && frame.glowWidth > 0;
    for (const footprint of footprints) {
      footprint.mesh.visible = lit;
      if (!lit) {
        continue;
      }
      footprint.mesh.position.set(
        footprint.offset.x + frame.glowX,
        frame.glowY,
        footprint.offset.z,
      );
      footprint.mesh.scale.set(frame.glowWidth * 1.5, 1, FOOTPRINT_DEPTH);
      footprint.glow.uniforms.uOpacity.value = frame.glow;
    }
  };

  return {
    group,
    plateMaterial,
    supportMaterial,
    broomMaterial,
    attachLod: (lod) => {
      if (brooms !== null) {
        return;
      }
      lod.updateMatrixWorld(true);
      const metal = meshNamed(lod, 'pin_metal', '06-lod');
      const geometry: BufferGeometry = metal.geometry;
      lodNode = metal.matrixWorld.clone();
      brooms = new InstancedMesh(geometry, broomMaterial.material, SLOTS);
      brooms.frustumCulled = false;
      brooms.count = 0;
      group.add(brooms);
    },
    prepareAnchors: (metal, rotation) => {
      anchors ??= pickAnchors(metal, rotation);
    },
    hasAnchors: () => anchors !== null,
    update: (frame) => {
      const plateBottom = frame.top + PLATE_GAP;
      plate.position.set(0, plateBottom + PLATE_THICKNESS / 2, PLATE_FRONT - PLATE_DEPTH / 2);
      writeSupports(frame, plateBottom);
      writeBrooms(frame);
      writeFootprints(frame);
    },
    dispose: () => {
      plate.geometry.dispose();
      supportGeometry.dispose();
      supports.dispose();
      brooms?.dispose();
      footprintGeometry.dispose();
      for (const footprint of footprints) {
        footprint.glow.material.dispose();
      }
      plateMaterial.material.dispose();
      supportMaterial.material.dispose();
      broomMaterial.material.dispose();
    },
  };
};

export const setSlice = (uniforms: UberUniforms, plane: number, color: Color, cap: Color): void => {
  uniforms.uSliceOn.value = 1;
  uniforms.uSliceNormal.value.set(0, 1, 0);
  uniforms.uSliceConstant.value = -plane;
  uniforms.uSliceColor.value.copy(color);
  uniforms.uSliceWidth.value = 0.6;
  uniforms.uCapOn.value = 1;
  uniforms.uCapColor.value.copy(cap);
};
