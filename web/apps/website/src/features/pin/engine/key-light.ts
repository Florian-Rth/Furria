import type { Camera, DirectionalLight, Matrix4 } from 'three';
import { Vector3 } from 'three';
import type { StagePose } from './pose';

export type KeyAim = (
  key: DirectionalLight,
  pose: StagePose,
  pinMatrix: Matrix4,
  camera: Camera,
) => void;

const KEY_DISTANCE = 140;
const SIDE_WEIGHT = -0.75;
const AHEAD_WEIGHT = 0.45;

export const createKeyAim = (): KeyAim => {
  const home = new Vector3(-60, 80, 100).normalize();
  const normal = new Vector3();
  const right = new Vector3();
  const ahead = new Vector3();
  const tangent = new Vector3();
  const graze = new Vector3();

  return (key, pose, pinMatrix, camera) => {
    if (pose.graze <= 0) {
      key.position.copy(home).multiplyScalar(KEY_DISTANCE);
      return;
    }
    normal.set(0, 0, 1).transformDirection(pinMatrix);
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    camera.getWorldDirection(ahead);
    tangent.copy(right).multiplyScalar(SIDE_WEIGHT).addScaledVector(ahead, AHEAD_WEIGHT);
    tangent.addScaledVector(normal, -tangent.dot(normal)).normalize();
    graze
      .copy(normal)
      .multiplyScalar(Math.sin(pose.grazeElevation))
      .addScaledVector(tangent, Math.cos(pose.grazeElevation))
      .normalize();
    key.position
      .copy(home)
      .lerp(graze, Math.min(1, pose.graze))
      .normalize()
      .multiplyScalar(KEY_DISTANCE);
  };
};
