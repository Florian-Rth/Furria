import type { Object3D, PerspectiveCamera } from 'three';
import { Vector3 } from 'three';
import { DEG } from '../../engine/easing';
import { framedHeight, framedY } from '../../engine/screen-frame';

const screen = new Vector3();
const toward = new Vector3();

export const pixelAt = (camera: PerspectiveCamera, at: Vector3, viewHeight: number): number => {
  const depth = Math.max(1, camera.position.distanceTo(at));
  return (2 * depth * Math.tan((camera.fov * DEG) / 2)) / Math.max(1, viewHeight);
};

export const placeOnScreen = (
  camera: PerspectiveCamera,
  mesh: Object3D,
  centre: Vector3,
  x: number,
  y: number,
  behind: number,
  height: number,
  units: number,
): void => {
  screen.set(x * 2 - 1, 1 - framedY(y) * 2, 0.5).unproject(camera);
  toward.copy(screen).sub(camera.position).normalize();
  const depth = camera.position.distanceTo(centre) + behind;
  mesh.position.copy(camera.position).addScaledVector(toward, depth);
  mesh.quaternion.copy(camera.quaternion);
  const visible = 2 * depth * Math.tan((camera.fov * DEG) / 2);
  const size = (visible * framedHeight(height)) / units;
  mesh.scale.set(size, size, 1);
};

export const toScreen = (
  camera: PerspectiveCamera,
  at: Vector3,
  width: number,
  height: number,
  into: Vector3,
): Vector3 => {
  into.copy(at).project(camera);
  return into.set((into.x * 0.5 + 0.5) * width, (0.5 - into.y * 0.5) * height, into.z);
};

export const fromScreen = (
  camera: PerspectiveCamera,
  x: number,
  y: number,
  width: number,
  height: number,
  depthOf: Vector3,
  into: Vector3,
): Vector3 => {
  const depth = toward.copy(depthOf).project(camera).z;
  return into.set((x / width) * 2 - 1, 1 - (y / height) * 2, depth).unproject(camera);
};

export interface MonumentSpot {
  x: number;
  y: number;
  height: number;
}

export interface MonumentColumn {
  left: number;
  width: number;
}

const SIDE_MARGIN = 0.06;

export const fitMonumentSpot = (
  spot: Readonly<MonumentSpot>,
  glyphWidth: number,
  units: number,
  aspect: number,
  into: MonumentSpot,
  column?: Readonly<MonumentColumn>,
): MonumentSpot => {
  const widthOf = (height: number): number => ((glyphWidth / units) * height) / aspect;
  const room = column === undefined ? 1 - 2 * SIDE_MARGIN : column.width;
  const wanted = widthOf(spot.height);
  into.height = wanted > room && wanted > 0 ? (spot.height * room) / wanted : spot.height;
  into.y = spot.y;
  const half = widthOf(into.height) / 2;
  into.x =
    column === undefined
      ? Math.min(1 - SIDE_MARGIN - half, Math.max(SIDE_MARGIN + half, spot.x))
      : column.left + half;
  return into;
};
