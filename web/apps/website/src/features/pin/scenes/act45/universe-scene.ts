import { Vector3 } from 'three';
import { DEG, easeInOutCubic, lerp, progressIn, smoothstep } from '../../engine/easing';
import type { StageRect, Viewport } from '../../engine/pose';
import { HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import {
  cameraScratch,
  lerpRect,
  pinScratch,
  rectScratch,
  resetCamera,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import type { TimedPlay } from '../../engine/timed-play';
import { CONFETTI_AT } from '../../pin-play-marks';
import type { ConfettiBurst } from '../../stage/confetti-burst';
import { createConfettiBurst } from '../../stage/confetti-burst';
import { SURFACES } from '../../stage/surfaces';
import type { SwarmUniforms } from '../../stage/swarm-material';
import { handoffRectOf } from './act45-handoff';
import {
  captureGalaxy,
  disposeGalaxy,
  GALAXY_FAR_AZIMUTH,
  GALAXY_FAR_ELEVATION,
  galaxyOf,
} from './galaxy-stage';

const ONLY_06 = modelWeights(['06']);
const NOTHING = modelWeights([]);
const PULL: readonly [number, number] = [0.03, 0.44];
const PUSH: readonly [number, number] = [0.5, 0.74];
const CLEAR: readonly [number, number] = [0.5, 0.64];
const GALAXY_IN: readonly [number, number] = [0.08, 0.26];
const DRIFT_AZIMUTH = 10 * DEG;
const CONFETTI_SECONDS = 4;
const CONFETTI_STILL_SECONDS = 0.9;
const PHONE_FAR_DOLLY = 15;
const DESKTOP_FAR_DOLLY = 22;
const RECEDE_MM = 1100;
const FINAL_DOLLY = 1.35;
const SWITCH_DOLLY = 4.2;
const RAMP_FROM_DOLLY = 3.3;
const FINAL_ELEVATION = 10 * DEG;
const IDLE_YAW = 8 * DEG;
const WIDE_FAR = 6000;
const NORMAL_FAR = 1500;
const PIN_LENGTH_MM = 43;
const NEIGHBOUR_CAP = 0.4;
const NEAR_MM = 130;
const NEAR_SHARE = 0.4;
const CLEAR_RADIUS = 0.72;
const PHONE_COPY_EDGE = 0.3;
const DESKTOP_COPY_EDGE = 0.34;
const COPY_BAND = 0.1;
const PHONE_FAR_RECT: StageRect = { x: 0, y: 0, width: 1, height: 0.74 };
const DESKTOP_FAR_RECT: StageRect = { x: 0.34, y: 0, width: 0.66, height: 1 };

const writeCopyMask = (uniforms: SwarmUniforms, viewport: Viewport): void => {
  const desktop = isDesktop(viewport);
  uniforms.uCopyMask.value.set(
    desktop ? 0 : 1,
    desktop ? DESKTOP_COPY_EDGE : PHONE_COPY_EDGE,
    1,
    COPY_BAND,
  );
};

export const createUniverseScene: SceneFactory = (kit) => {
  const galaxy = galaxyOf(kit);
  let burst: ConfettiBurst | null = null;
  let confetti = 0;
  let confettiForward = true;
  let galaxyTime = 0;
  let dollyNow = 1;
  let lastProgress = 0;
  const camera = cameraScratch();
  const pin = pinScratch();
  const rect = rectScratch();
  const centre = new Vector3();
  const behind = new Vector3();
  const light = new Vector3();
  const projected = new Vector3();

  const ensureBurst = (): ConfettiBurst | null => {
    const parts = kit.rig.parts();
    if (burst === null && parts !== null) {
      burst = createConfettiBurst(parts);
      kit.scene.add(burst.group);
      kit.warmUp();
    }
    return burst;
  };

  const plays: readonly TimedPlay[] = [
    {
      at: CONFETTI_AT,
      duration: CONFETTI_SECONDS,
      rewindDuration: 0.3,
      run: (t) => {
        confettiForward = t >= confetti;
        confetti = t;
      },
    },
  ];

  const restoreFar = (): void => {
    if (kit.camera.far !== NORMAL_FAR) {
      kit.camera.far = NORMAL_FAR;
      kit.camera.updateProjectionMatrix();
    }
  };

  const writeGalaxy = (p: number, ambient: boolean, time: number, viewport: Viewport): void => {
    const { uniforms } = galaxy.swarm;
    galaxyTime = ambient ? time : galaxyTime;
    uniforms.uTime.value = galaxyTime;
    uniforms.uTurn.value = p * 2.4;
    const push = easeInOutCubic(progressIn(p, PUSH[0], PUSH[1]));
    centre.setFromMatrixPosition(kit.rig.root.matrixWorld);
    behind
      .copy(centre)
      .sub(kit.camera.position)
      .normalize()
      .multiplyScalar(RECEDE_MM * push)
      .add(centre);
    uniforms.uSpace.value.makeTranslation(behind.x, behind.y, behind.z);
    uniforms.uCentreSpace.value.makeTranslation(centre.x, centre.y, centre.z);
    uniforms.uOpacity.value = smoothstep(GALAXY_IN[0], GALAXY_IN[1], p) * lerp(1, 0.55, push);
    uniforms.uCentreOpacity.value = smoothstep(RAMP_FROM_DOLLY, SWITCH_DOLLY, dollyNow);
    const distance = Math.max(1, kit.camera.position.distanceTo(centre));
    const heroNdc = (PIN_LENGTH_MM * kit.camera.projectionMatrix.elements[5]) / distance;
    uniforms.uSpriteCap.value = Math.max(0.012, heroNdc * NEIGHBOUR_CAP);
    uniforms.uNear.value = Math.max(NEAR_MM, distance * NEAR_SHARE);
    projected.copy(centre).project(kit.camera);
    uniforms.uClear.value.set(
      projected.x,
      projected.y,
      CLEAR_RADIUS * smoothstep(CLEAR[0], CLEAR[1], p),
      viewport.width / viewport.height,
    );
    writeCopyMask(uniforms, viewport);
  };

  const writeConfetti = (viewport: Viewport, ambient: boolean): void => {
    const confettiBurst = confetti > 0 ? ensureBurst() : null;
    if (confettiBurst === null) {
      ensureBurst();
      return;
    }
    confettiBurst.group.visible = confetti > 0 && confetti < 1 && confettiForward;
    centre.setFromMatrixPosition(kit.rig.root.matrixWorld);
    const swarm = confettiBurst.swarm.uniforms;
    swarm.uSpace.value.makeTranslation(centre.x, centre.y, centre.z);
    swarm.uTime.value = ambient ? confetti * CONFETTI_SECONDS : CONFETTI_STILL_SECONDS;
    swarm.uOpacity.value =
      (ambient ? 1 : smoothstep(0, 0.15, confetti)) * (1 - smoothstep(0.8, 1, confetti));
    swarm.uFall.value = 42;
    light.set(-0.45, 0.75, 0.55).transformDirection(kit.camera.matrixWorldInverse);
    swarm.uLight.value.copy(light);
    writeCopyMask(swarm, viewport);
  };

  return {
    id: 'universe',
    requires: ['06', '07'],
    edges: { in: 'cut', out: 'blend' },
    plays,
    enter: () => {},
    exit: () => {
      galaxy.mesh.visible = false;
      if (burst !== null) {
        burst.group.visible = false;
      }
      if (lastProgress < 0.2) {
        galaxy.release();
      }
      restoreFar();
    },
    dispose: () => {
      restoreFar();
      disposeGalaxy(kit);
      if (burst !== null) {
        burst.group.removeFromParent();
        burst.dispose();
      }
    },
    update: (frame) => {
      const p = frame.progress;
      lastProgress = p;
      const live = frame.active || (confetti > 0 && confetti < 1);
      if (!live) {
        galaxy.mesh.visible = false;
        if (burst !== null) {
          burst.group.visible = false;
        }
        restoreFar();
        return;
      }
      if (!galaxy.captured() && p > 0.04) {
        captureGalaxy(kit);
      }
      if (kit.camera.far !== WIDE_FAR) {
        kit.camera.far = WIDE_FAR;
        kit.camera.updateProjectionMatrix();
      }
      writeGalaxy(p, frame.ambient, frame.time, frame.viewport);
      galaxy.mesh.visible = galaxy.captured() && frame.active;
      writeConfetti(frame.viewport, frame.ambient);
    },
    pose: (frame) => {
      const p = frame.progress;
      const { viewport } = frame;
      const desktop = isDesktop(viewport);
      const pull = easeInOutCubic(progressIn(p, PULL[0], PULL[1]));
      const push = easeInOutCubic(progressIn(p, PUSH[0], PUSH[1]));
      const out = pull * (1 - push);
      const far = desktop ? DESKTOP_FAR_DOLLY : PHONE_FAR_DOLLY;
      const dolly = Math.exp(Math.log(far) * out + Math.log(FINAL_DOLLY) * push);
      dollyNow = dolly;
      resetCamera(camera);
      camera.dolly = dolly;
      camera.elevation = GALAXY_FAR_ELEVATION * out + FINAL_ELEVATION * push;
      camera.azimuth =
        GALAXY_FAR_AZIMUTH * out +
        DRIFT_AZIMUTH * Math.sin(Math.PI * progressIn(p, PULL[0], PUSH[1]));
      const yaw = frame.ambient
        ? Math.sin(frame.time * 0.6) * IDLE_YAW * smoothstep(0.74, 0.8, p)
        : 0;
      setVec(pin.position, 0, 0, 0);
      setVec(pin.rotation, HERO_ROTATION[0], HERO_ROTATION[1], HERO_ROTATION[2]);
      setVec(pin.spin, 0, yaw, 0);
      pin.scale = 1;
      lerpRect(rect, handoffRectOf(viewport), desktop ? DESKTOP_FAR_RECT : PHONE_FAR_RECT, out);
      return {
        camera,
        pin,
        rect,
        surface: SURFACES.goldHero,
        models: dolly < SWITCH_DOLLY ? ONLY_06 : NOTHING,
        enamel: { fill: 1, opacity: 1, lift: 0 },
        envTurn: 0.4 + 0.2 * push,
        envIntensity: 1,
        key: 1.2,
        rim: lerp(1.6, 2.2, push),
        stageOpacity: 1,
      };
    },
  };
};
