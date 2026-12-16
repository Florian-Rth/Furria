import { PerspectiveCamera, Spherical } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { PinSection, PinSectionId } from '../pin-sections';
import { clamp01, DEG, easeInOutCubic, lerp } from './easing';
import type { CameraPose, PinPose, StagePose, StageRect, Viewport } from './pose';
import { HERO_ROTATION, isDesktop } from './pose';
import type { ScrollSample } from './scroll-track';

export type PinExploreView = 'gold' | 'xray' | 'parts';

export interface ExploreRig {
  active: () => boolean;
  synthetic: () => boolean;
  open: () => void;
  close: () => void;
  setView: (view: PinExploreView) => void;
  setSlider: (value: number) => void;
  attachSurface: (element: HTMLElement) => () => void;
  step: (dt: number, ambient: boolean) => boolean;
  turn: (azimuthStep: number, elevationStep: number) => void;
  labelFade: () => number;
  sample: (real: ScrollSample, viewport: Viewport) => ScrollSample;
  apply: (pose: StagePose, viewport: Viewport) => StagePose;
  moving: () => boolean;
  dispose: () => void;
}

interface ExploreTarget {
  section: PinSectionId;
  progress: number;
}

const OPEN_SECONDS = 0.8;
const FADE_OUT_SECONDS = 0.22;
const FADE_IN_SECONDS = 0.3;
const PROXY_DISTANCE = 150;
const MIN_DISTANCE = 70;
const MAX_DISTANCE = 260;
const MIN_POLAR = 35 * DEG;
const MAX_POLAR = 145 * DEG;
const PARTS_AZIMUTH = 70 * DEG;
const DAMPING = 0.08;
const ROTATE_SPEED = 0.85;
const IDLE_SECONDS = 4;
const DRIFT_RAMP_SECONDS = 2;
const DRIFT_SPEED = 0.22;
const XRAY_PROGRESS = 0.95;
const PARTS_FROM = 0.1;
const PARTS_APART = 0.55;
const PARTS_FLAT = 0.74;
const DEFAULT_SLIDER = 0.5;
const SETTLED = 1e-4;
const PHONE_RECT: StageRect = { x: 0.04, y: 0.1, width: 0.92, height: 0.6 };
const DESKTOP_RECT: StageRect = { x: 0.14, y: 0.08, width: 0.72, height: 0.7 };
const BEFORE = 2;
const AFTER = -1;

const partsProgressOf = (slider: number): number =>
  slider <= 0.5
    ? lerp(PARTS_FROM, PARTS_APART, slider / 0.5)
    : lerp(PARTS_APART, PARTS_FLAT, (slider - 0.5) / 0.5);

const wrapAngle = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

type OrbitModule = typeof import('three/addons/controls/OrbitControls.js');

let orbitModule: Promise<OrbitModule> | null = null;

const loadOrbit = (): Promise<OrbitModule> => {
  orbitModule ??= import('three/addons/controls/OrbitControls.js');
  return orbitModule;
};

export const createExploreRig = (
  sections: readonly PinSection[],
  onTouched: () => void,
): ExploreRig => {
  const proxy = new PerspectiveCamera(30, 1, 1, 1000);
  const spherical = new Spherical();
  const progress = new Map<PinSectionId, number>();
  const scrolled = new Map<PinSectionId, number>();
  const anchored = new Map<PinSectionId, number>();
  const synthetic: ScrollSample = {
    y: 0,
    settled: true,
    viewportHeight: 1,
    progress,
    scrolled,
    anchored,
  };
  const rect: StageRect = { x: 0, y: 0, width: 1, height: 1 };
  const camera: CameraPose = {
    azimuth: 0,
    elevation: 0,
    roll: 0,
    dolly: 1,
    trueScale: 0,
    target: [0, 0, 0],
    fov: 26,
    free: 0,
    eye: [0, 0, 0],
    look: [0, 0, 0],
    up: [0, 0, 1],
    box: 0,
    boxWorld: 0,
    boxCentre: [0, 0, 0],
    boxHalf: [0, 0, 0],
  };
  const rotation: [number, number, number] = [0, 0, 0];
  const spin: [number, number, number] = [0, 0, 0];
  const pin: PinPose = { position: [0, 0, 0], rotation, spin, scale: 1 };
  let composed: StagePose | null = null;
  let orbitMoving = false;
  let active = false;
  let closing = false;
  let wanted: PinExploreView = 'gold';
  let shown: PinExploreView = 'gold';
  let slider = DEFAULT_SLIDER;
  let blend = 0;
  let fade = 1;
  let azimuth = 0;
  let lastTheta = 0;
  let elevation = 0;
  let zoom = 1;
  let idle = 0;
  let drift = 0;
  let driftRamp = 0;
  let touched = false;
  let interacting = false;
  let controls: OrbitControls | null = null;
  let surface: HTMLElement | null = null;
  let disposed = false;

  const targetOf = (view: PinExploreView): ExploreTarget | null => {
    if (view === 'xray') {
      return { section: 'backbone', progress: XRAY_PROGRESS };
    }
    if (view === 'parts') {
      return { section: 'explode', progress: partsProgressOf(slider) };
    }
    return null;
  };

  const onStart = (): void => {
    interacting = true;
    idle = 0;
    driftRamp = 0;
    if (!touched) {
      touched = true;
      onTouched();
    }
  };

  const onEnd = (): void => {
    interacting = false;
  };

  const limitAzimuth = (): void => {
    if (controls === null) {
      return;
    }
    const limit = shown === 'parts' ? PARTS_AZIMUTH : Number.POSITIVE_INFINITY;
    controls.minAzimuthAngle = -limit;
    controls.maxAzimuthAngle = limit;
  };

  const resetOrbit = (): void => {
    proxy.position.set(0, 0, PROXY_DISTANCE);
    proxy.lookAt(0, 0, 0);
    azimuth = 0;
    lastTheta = 0;
    elevation = 0;
    zoom = 1;
    if (controls !== null) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
    limitAzimuth();
  };

  const releaseControls = (): void => {
    if (controls === null) {
      return;
    }
    controls.removeEventListener('start', onStart);
    controls.removeEventListener('end', onEnd);
    controls.dispose();
    controls = null;
  };

  const buildControls = (): void => {
    const element = surface;
    if (element === null || !active || closing || controls !== null) {
      return;
    }
    void loadOrbit().then(({ OrbitControls: Controls }) => {
      if (disposed || surface !== element || !active || closing || controls !== null) {
        return;
      }
      const next = new Controls(proxy, element);
      next.enableDamping = true;
      next.dampingFactor = DAMPING;
      next.enablePan = false;
      next.rotateSpeed = ROTATE_SPEED;
      next.minDistance = MIN_DISTANCE;
      next.maxDistance = MAX_DISTANCE;
      next.minPolarAngle = MIN_POLAR;
      next.maxPolarAngle = MAX_POLAR;
      next.addEventListener('start', onStart);
      next.addEventListener('end', onEnd);
      controls = next;
      resetOrbit();
    });
  };

  const readOrbit = (): void => {
    if (controls === null) {
      return;
    }
    controls.update();
    spherical.setFromVector3(proxy.position);
    const turn = wrapAngle(spherical.theta - lastTheta);
    const nextElevation = Math.PI / 2 - spherical.phi;
    const nextZoom = spherical.radius / PROXY_DISTANCE;
    orbitMoving =
      Math.abs(turn) > SETTLED ||
      Math.abs(nextElevation - elevation) > SETTLED ||
      Math.abs(nextZoom - zoom) > SETTLED;
    azimuth += turn;
    lastTheta = spherical.theta;
    elevation = nextElevation;
    zoom = nextZoom;
  };

  const fillSample = (real: ScrollSample, viewport: Viewport, target: ExploreTarget): void => {
    synthetic.y = real.y;
    synthetic.viewportHeight = real.viewportHeight;
    const index = sections.findIndex((section) => section.id === target.section);
    sections.forEach((section, at) => {
      const p = at < index ? BEFORE : at > index ? AFTER : target.progress;
      const length = section.lengthInScreens * viewport.height;
      progress.set(section.id, p);
      scrolled.set(section.id, p * length);
      anchored.set(section.id, p * length);
    });
  };

  return {
    active: () => active,
    synthetic: () => active && targetOf(shown) !== null,
    open: () => {
      if (active && closing) {
        closing = false;
        wanted = 'gold';
        buildControls();
        return;
      }
      active = true;
      closing = false;
      wanted = 'gold';
      shown = 'gold';
      slider = DEFAULT_SLIDER;
      fade = 1;
      idle = 0;
      drift = 0;
      driftRamp = 0;
      resetOrbit();
      buildControls();
    },
    close: () => {
      closing = true;
      wanted = 'gold';
      releaseControls();
    },
    setView: (view) => {
      if (!closing) {
        wanted = view;
      }
    },
    setSlider: (value) => {
      slider = clamp01(value);
    },
    attachSurface: (element) => {
      surface = element;
      buildControls();
      return () => {
        if (surface === element) {
          surface = null;
          releaseControls();
        }
      };
    },
    step: (dt, ambient) => {
      let switched = false;
      if (!active) {
        return switched;
      }
      if (shown !== wanted) {
        fade = Math.max(0, fade - dt / FADE_OUT_SECONDS);
        if (fade === 0) {
          shown = wanted;
          switched = true;
          resetOrbit();
        }
      } else {
        fade = Math.min(1, fade + dt / FADE_IN_SECONDS);
      }
      const goal = closing && shown === 'gold' ? 0 : 1;
      const delta = dt / OPEN_SECONDS;
      blend = goal > blend ? Math.min(goal, blend + delta) : Math.max(goal, blend - delta);
      readOrbit();
      idle = interacting ? 0 : idle + dt;
      if (ambient && idle > IDLE_SECONDS) {
        driftRamp = Math.min(1, driftRamp + dt / DRIFT_RAMP_SECONDS);
        drift += DRIFT_SPEED * driftRamp * dt;
      } else {
        driftRamp = 0;
      }
      if (closing && blend === 0) {
        active = false;
        closing = false;
        drift = 0;
      }
      return switched;
    },
    turn: (azimuthStep, elevationStep) => {
      if (controls === null || closing) {
        return;
      }
      spherical.setFromVector3(proxy.position);
      spherical.theta -= azimuthStep;
      spherical.phi = Math.min(MAX_POLAR, Math.max(MIN_POLAR, spherical.phi - elevationStep));
      proxy.position.setFromSpherical(spherical);
      proxy.lookAt(0, 0, 0);
      controls.update();
      idle = 0;
      driftRamp = 0;
    },
    labelFade: () => {
      if (!active) {
        return 1;
      }
      return closing && shown !== 'gold' ? 0 : fade;
    },
    sample: (real, viewport) => {
      const target = active ? targetOf(shown) : null;
      if (target === null) {
        return real;
      }
      fillSample(real, viewport, target);
      return synthetic;
    },
    apply: (pose, viewport) => {
      if (!active) {
        return pose;
      }
      const amount = easeInOutCubic(blend);
      const goal = isDesktop(viewport) ? DESKTOP_RECT : PHONE_RECT;
      rect.x = lerp(pose.rect.x, goal.x, amount);
      rect.y = lerp(pose.rect.y, goal.y, amount);
      rect.width = lerp(pose.rect.width, goal.width, amount);
      rect.height = lerp(pose.rect.height, goal.height, amount);
      Object.assign(camera, pose.camera);
      camera.azimuth = pose.camera.azimuth + azimuth * amount;
      camera.elevation = pose.camera.elevation + elevation * amount;
      camera.dolly = pose.camera.dolly * lerp(1, zoom, amount);
      camera.trueScale = pose.camera.trueScale * (1 - amount);
      Object.assign(pin, pose.pin);
      pin.rotation = rotation;
      pin.spin = spin;
      const gold = shown === 'gold' ? amount : 0;
      for (let axis = 0; axis < 3; axis += 1) {
        rotation[axis] = lerp(pose.pin.rotation[axis] ?? 0, HERO_ROTATION[axis] ?? 0, gold);
        spin[axis] = lerp(pose.pin.spin[axis] ?? 0, 0, gold);
      }
      composed ??= { ...pose };
      Object.assign(composed, pose);
      composed.rect = rect;
      composed.camera = camera;
      composed.pin = pin;
      composed.envTurn = pose.envTurn + drift * amount;
      composed.stageOpacity = pose.stageOpacity * fade;
      return composed;
    },
    moving: () =>
      active && (interacting || orbitMoving || fade < 1 || blend < 1 || driftRamp > 0 || closing),
    dispose: () => {
      disposed = true;
      releaseControls();
      active = false;
    },
  };
};
