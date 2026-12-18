import type { CameraPose, PinPose, StageRect } from './pose';
import { FIT_CAMERA } from './pose';
import type { Vec3 } from './vec';

export type MutableVec3 = [number, number, number];

export interface CameraScratch extends CameraPose {
  target: MutableVec3;
  eye: MutableVec3;
  look: MutableVec3;
  up: MutableVec3;
  boxCentre: MutableVec3;
  boxHalf: MutableVec3;
}

export interface PinScratch extends PinPose {
  position: MutableVec3;
  rotation: MutableVec3;
  spin: MutableVec3;
}

export const setVec = (into: MutableVec3, x: number, y: number, z: number): MutableVec3 => {
  into[0] = x;
  into[1] = y;
  into[2] = z;
  return into;
};

export const copyVec = (into: MutableVec3, from: Vec3): MutableVec3 =>
  setVec(into, from[0], from[1], from[2]);

export const lerpVec = (into: MutableVec3, from: Vec3, to: Vec3, amount: number): MutableVec3 =>
  setVec(
    into,
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount,
  );

export const cameraScratch = (): CameraScratch => ({
  ...FIT_CAMERA,
  target: [0, 0, 0],
  eye: [0, 0, 0],
  look: [0, 0, 0],
  up: [0, 0, 1],
  boxCentre: [0, 0, 0],
  boxHalf: [0, 0, 0],
});

export const resetCamera = (camera: CameraScratch): CameraScratch => {
  camera.azimuth = FIT_CAMERA.azimuth;
  camera.elevation = FIT_CAMERA.elevation;
  camera.roll = FIT_CAMERA.roll;
  camera.dolly = FIT_CAMERA.dolly;
  camera.trueScale = FIT_CAMERA.trueScale;
  camera.fov = FIT_CAMERA.fov;
  camera.free = 0;
  camera.box = 0;
  camera.boxWorld = 0;
  setVec(camera.target, 0, 0, 0);
  setVec(camera.eye, 0, 0, 0);
  setVec(camera.look, 0, 0, 0);
  setVec(camera.up, 0, 0, 1);
  setVec(camera.boxCentre, 0, 0, 0);
  setVec(camera.boxHalf, 0, 0, 0);
  return camera;
};

export const pinScratch = (): PinScratch => ({
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  spin: [0, 0, 0],
  scale: 1,
});

export const placePin = (
  pin: PinScratch,
  rotation: Vec3,
  spinY: number,
  scale: number,
): PinScratch => {
  setVec(pin.position, 0, 0, 0);
  copyVec(pin.rotation, rotation);
  setVec(pin.spin, 0, spinY, 0);
  pin.scale = scale;
  return pin;
};

export const rectScratch = (): StageRect => ({ x: 0, y: 0, width: 1, height: 1 });

export const lerpRect = (
  into: StageRect,
  from: StageRect,
  to: StageRect,
  amount: number,
): StageRect => {
  into.x = from.x + (to.x - from.x) * amount;
  into.y = from.y + (to.y - from.y) * amount;
  into.width = from.width + (to.width - from.width) * amount;
  into.height = from.height + (to.height - from.height) * amount;
  return into;
};
