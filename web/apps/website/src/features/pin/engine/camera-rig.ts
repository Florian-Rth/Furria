import type { Box3, Matrix4 } from 'three';
import { Euler, MathUtils, PerspectiveCamera, Vector2, Vector3 } from 'three';
import { lerp } from './easing';
import type { StagePose, StageRect, Viewport } from './pose';
import { BASE_FOV } from './pose';

export interface CameraRig {
  camera: PerspectiveCamera;
  update: (
    pose: StagePose,
    outline: readonly Vector3[],
    box: Box3,
    viewport: Viewport,
    dt: number,
    pinMatrix: Matrix4,
  ) => boolean;
  snap: () => void;
  stageCentre: () => Vector2;
  stageRadius: () => number;
  stageBottom: () => number;
}

export const TRUE_SCALE_PX_PER_MM = 6;
const RECT_MARGIN = 0.04;
const SPRING_OMEGA = 33;
const SETTLED = 1e-4;
const FIT_NEAR = 5;
const FREE_NEAR = 0.4;

interface Spring {
  value: number;
  velocity: number;
}

const stepSpring = (spring: Spring, target: number, dt: number): void => {
  const decay = Math.exp(-SPRING_OMEGA * dt);
  const delta = spring.value - target;
  const temp = (spring.velocity + SPRING_OMEGA * delta) * dt;
  spring.velocity = (spring.velocity - SPRING_OMEGA * temp) * decay;
  spring.value = target + (delta + temp) * decay;
};

interface CameraChannels {
  azimuth: number;
  elevation: number;
  roll: number;
  distance: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  offsetX: number;
  offsetY: number;
  fov: number;
}

type Channel = keyof CameraChannels;

const SPRUNG_CHANNELS: readonly Channel[] = [
  'azimuth',
  'elevation',
  'roll',
  'distance',
  'targetX',
  'targetY',
  'targetZ',
  'fov',
];

const springOf = (): Spring => ({ value: 0, velocity: 0 });

const setViewDirection = (into: Vector3, azimuth: number, elevation: number): Vector3 =>
  into.set(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  );

export const createCameraRig = (): CameraRig => {
  const camera = new PerspectiveCamera(BASE_FOV, 1, 5, 6000);
  const springs: Record<Channel, Spring> = {
    azimuth: springOf(),
    elevation: springOf(),
    roll: springOf(),
    distance: springOf(),
    targetX: springOf(),
    targetY: springOf(),
    targetZ: springOf(),
    offsetX: springOf(),
    offsetY: springOf(),
    fov: springOf(),
  };
  const goals: CameraChannels = {
    azimuth: 0,
    elevation: 0,
    roll: 0,
    distance: 0,
    targetX: 0,
    targetY: 0,
    targetZ: 0,
    offsetX: 0,
    offsetY: 0,
    fov: BASE_FOV,
  };
  let primed = false;
  const centre = new Vector2(0.5, 0.5);
  let radius = 0.8;
  let bottom = 0.3;
  const rotation = new Euler(0, 0, 0, 'XYZ');
  const target = new Vector3();
  const lookAt = new Vector3();
  const back = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const worldUp = new Vector3(0, 1, 0);
  const point = new Vector3();
  const eye = new Vector3();
  const pinPosition = new Vector3();
  const freeEye = new Vector3();
  const freeLook = new Vector3();
  const freeUp = new Vector3();
  const fitUp = new Vector3();
  const outlineLook = new Vector3();
  const boxCorners = Array.from({ length: 8 }, () => new Vector3());

  const writeBoxCorners = (pose: StagePose): readonly Vector3[] => {
    const { boxCentre, boxHalf } = pose.camera;
    boxCorners.forEach((corner, index) => {
      corner.set(
        boxCentre[0] + (index & 1 ? boxHalf[0] : -boxHalf[0]),
        boxCentre[1] + (index & 2 ? boxHalf[1] : -boxHalf[1]),
        boxCentre[2] + (index & 4 ? boxHalf[2] : -boxHalf[2]),
      );
    });
    return boxCorners;
  };

  let worldPoints = false;

  const placePoint = (source: Vector3, pose: StagePose): Vector3 =>
    worldPoints
      ? point.copy(source)
      : point
          .copy(source)
          .multiplyScalar(pose.pin.scale)
          .applyEuler(rotation)
          .add(pinPosition.set(pose.pin.position[0], pose.pin.position[1], pose.pin.position[2]));

  const fitDistance = (
    outline: readonly Vector3[],
    pose: StagePose,
    aspect: number,
    rect: StageRect,
  ): number => {
    setViewDirection(back, pose.camera.azimuth, pose.camera.elevation).normalize();
    right.crossVectors(worldUp, back).normalize();
    up.crossVectors(back, right).normalize();
    const tanV = Math.tan(MathUtils.degToRad(pose.camera.fov) / 2);
    const tanH = tanV * aspect;
    const usable = 1 - 2 * RECT_MARGIN;
    const halfH = tanH * Math.max(0.05, rect.width) * usable;
    const halfV = tanV * Math.max(0.05, rect.height) * usable;
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const source of outline) {
      placePoint(source, pose).sub(lookAt);
      minX = Math.min(minX, point.dot(right));
      maxX = Math.max(maxX, point.dot(right));
      minY = Math.min(minY, point.dot(up));
      maxY = Math.max(maxY, point.dot(up));
    }
    if (outline.length > 0) {
      lookAt.addScaledVector(right, (minX + maxX) / 2).addScaledVector(up, (minY + maxY) / 2);
    }
    let distance = 0;
    for (const source of outline) {
      placePoint(source, pose).sub(lookAt);
      const x = Math.abs(point.dot(right));
      const y = Math.abs(point.dot(up));
      const z = point.dot(back);
      distance = Math.max(distance, x / halfH + z, y / halfV + z);
    }
    return distance;
  };

  const measureBottom = (outline: readonly Vector3[], pose: StagePose): number => {
    let lowest = 1;
    for (const source of outline) {
      placePoint(source, pose).project(camera);
      lowest = Math.min(lowest, point.y);
    }
    return lowest * 0.5 + 0.5;
  };

  return {
    camera,
    snap: () => {
      primed = false;
    },
    stageCentre: () => centre,
    stageRadius: () => radius,
    stageBottom: () => bottom,
    update: (pose, outline, box, viewport, dt, pinMatrix) => {
      const aspect = viewport.width / viewport.height;
      const { pin } = pose;
      rotation.set(pin.rotation[0], pin.rotation[1], pin.rotation[2]);
      lookAt.set(pin.position[0], pin.position[1], pin.position[2]);
      let fitted = fitDistance(outline, pose, aspect, pose.rect);
      const boxWeight = Math.min(1, Math.max(0, pose.camera.box));
      if (boxWeight > 0) {
        outlineLook.copy(lookAt);
        lookAt.set(pin.position[0], pin.position[1], pin.position[2]);
        worldPoints = pose.camera.boxWorld > 0.5;
        const boxed = fitDistance(writeBoxCorners(pose), pose, aspect, pose.rect);
        worldPoints = false;
        fitted = lerp(fitted, boxed, boxWeight);
        lookAt.lerpVectors(outlineLook, lookAt, boxWeight);
      }
      fitted *= pose.camera.dolly;
      lookAt.x += pose.camera.target[0];
      lookAt.y += pose.camera.target[1];
      lookAt.z += pose.camera.target[2];
      const tanV = Math.tan(MathUtils.degToRad(pose.camera.fov) / 2);
      const trueScale = viewport.height / (2 * tanV * TRUE_SCALE_PX_PER_MM) + box.max.z * pin.scale;
      goals.azimuth = pose.camera.azimuth;
      goals.elevation = pose.camera.elevation;
      goals.roll = pose.camera.roll;
      goals.distance = lerp(fitted, trueScale, pose.camera.trueScale);
      goals.targetX = lookAt.x;
      goals.targetY = lookAt.y;
      goals.targetZ = lookAt.z;
      goals.offsetX = pose.rect.x + pose.rect.width / 2;
      goals.offsetY = pose.rect.y + pose.rect.height / 2;
      goals.fov = pose.camera.fov;
      let moving = false;
      for (const channel of SPRUNG_CHANNELS) {
        const state = springs[channel];
        if (primed) {
          stepSpring(state, goals[channel], dt);
        } else {
          state.value = goals[channel];
          state.velocity = 0;
        }
        moving ||=
          Math.abs(state.value - goals[channel]) > SETTLED || Math.abs(state.velocity) > SETTLED;
      }
      springs.offsetX.value = goals.offsetX;
      springs.offsetY.value = goals.offsetY;
      primed = true;
      target.set(springs.targetX.value, springs.targetY.value, springs.targetZ.value);
      setViewDirection(eye, springs.azimuth.value, springs.elevation.value).multiplyScalar(
        springs.distance.value,
      );
      camera.position.copy(target).add(eye);
      fitUp.set(Math.sin(springs.roll.value), Math.cos(springs.roll.value), 0);
      const free = Math.min(1, Math.max(0, pose.camera.free));
      if (free > 0) {
        const { eye: eyePin, look: lookPin, up: upPin } = pose.camera;
        freeEye.set(eyePin[0], eyePin[1], eyePin[2]).applyMatrix4(pinMatrix);
        freeLook.set(lookPin[0], lookPin[1], lookPin[2]).applyMatrix4(pinMatrix);
        freeUp.set(upPin[0], upPin[1], upPin[2]).transformDirection(pinMatrix);
        camera.position.lerp(freeEye, free);
        target.lerp(freeLook, free);
        fitUp.lerp(freeUp, free).normalize();
      }
      camera.up.copy(fitUp);
      camera.lookAt(target);
      camera.near = lerp(FIT_NEAR, FREE_NEAR, free);
      camera.fov = springs.fov.value;
      camera.aspect = aspect;
      const centreX = goals.offsetX * viewport.width;
      const centreY = goals.offsetY * viewport.height;
      camera.setViewOffset(
        viewport.width,
        viewport.height,
        viewport.width / 2 - centreX,
        viewport.height / 2 - centreY,
        viewport.width,
        viewport.height,
      );
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      centre.set(goals.offsetX, 1 - goals.offsetY);
      radius = Math.max(pose.rect.width * aspect, pose.rect.height) * 0.75;
      bottom = measureBottom(outline, pose);
      return moving;
    },
  };
};
