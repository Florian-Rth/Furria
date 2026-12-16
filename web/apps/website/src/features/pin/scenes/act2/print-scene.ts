import type { Vector3 } from 'three';
import { Color, Euler, Group, Vector3 as ThreeVector3 } from 'three';
import { DEG, easeInOutCubic, lerp, progressIn, smoothstep } from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { HERO_ROTATION, isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import {
  cameraScratch,
  copyVec,
  lerpRect,
  lerpVec,
  pinScratch,
  rectScratch,
  resetCamera,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { Vec3 } from '../../engine/vec';
import type { PrintPlate } from '../../stage/print-plate';
import {
  createPrintPlate,
  PLATE_GAP,
  PLATE_PITCH_Z,
  PLATE_THICKNESS,
  PLATE_WIDTH,
  setSlice,
} from '../../stage/print-plate';
import { SURFACES } from '../../stage/surfaces';
import type { UberUniforms } from '../../stage/uber-chunk';
import type { PrintFailures } from './print-failures';
import { createPrintFailures } from './print-failures';

const NOTHING = modelWeights([]);
const ONLY_06 = modelWeights(['06']);
const FRONT: Vec3 = [0, 0, 0];
const HANG: Vec3 = [-12 * DEG, 20 * DEG, 125 * DEG];
const SETTING = 0.2;
const CUT = 0.95;
const SLICE: readonly [number, number] = [0.22, 0.6];
const OVERVIEW: readonly [number, number] = [0.6, 0.74];
const BLINK: readonly [number, number] = [0.75, 0.82];
const FALL: readonly [number, number] = [0.82, 0.88];
const WASH: readonly [number, number] = [0.88, 0.95];
const LIFT_STEP = 0.2;
const LIFT_EVERY = 0.04;
const SLICE_LIGHT = new Color(1.6, 1.25, 2.6);
const CAP_LIGHT = new Color(1.25, 1.02, 2);
const WASH_VIOLET = new Color(0.5, 0.32, 1);
const BROOM_RIM = new Color(0.7, 0.8, 1);
const FAILURE_HALF: Vec3 = [23, 12, 6];
const CLEAN_AT = 0.128;
const STUCK_CENTRE_X = -12.9;
const STUCK_UNTIL = 0.045;
const STUCK_HALF: Vec3 = [13, 8, 6];
const DESKTOP_PLATE_RECT: StageRect = { x: 0.36, y: 0.08, width: 0.62, height: 0.84 };
const CLOSE_MARGIN_BELOW = 7;
const CLOSE_MARGIN_SIDE = 5;
const CLOSE_MIN_WIDTH = 18;
const CLOSE_DEPTH = 9;
const PLATE_SPAN = PLATE_GAP + PLATE_THICKNESS;

interface HangExtent {
  top: number;
  bottom: number;
  points: readonly Vector3[];
}

export const createPrintScene: SceneFactory = (kit) => {
  const props = new Group();
  props.name = 'print-props';
  props.visible = false;
  kit.rig.root.add(props);
  const plate: PrintPlate = createPrintPlate(kit.rig.shared, kit.rig.clip);
  plate.group.visible = false;
  kit.scene.add(plate.group);
  let failures: PrintFailures | null = null;
  let extent: HangExtent | null = null;
  let extentSource: readonly Vector3[] | null = null;
  const camera = cameraScratch();
  const rect = rectScratch();
  const pin = pinScratch();
  const closeCentre: [number, number, number] = [0, 0, 0];
  const closeHalf: [number, number, number] = [0, 0, 0];
  const plateCentre: [number, number, number] = [0, 0, 0];
  const plateHalf: [number, number, number] = [0, 0, 0];
  const point = new ThreeVector3();
  const sliceUniforms: UberUniforms[] = [
    kit.rig.surface.uniforms,
    plate.supportMaterial.uniforms,
    plate.broomMaterial.uniforms,
  ];

  const hangExtent = (): HangExtent => {
    const outline = kit.rig.outline();
    if (extent !== null && extentSource === outline) {
      return extent;
    }
    const turn = new Euler(HANG[0], HANG[1], HANG[2]);
    const points = outline.map((source) => source.clone().applyEuler(turn));
    let top = Number.NEGATIVE_INFINITY;
    let bottom = Number.POSITIVE_INFINITY;
    for (const turned of points) {
      top = Math.max(top, turned.y);
      bottom = Math.min(bottom, turned.y);
    }
    extent = { top, bottom, points };
    extentSource = outline;
    return extent;
  };

  const sliceOf = (p: number): number => easeInOutCubic(progressIn(p, SLICE[0], SLICE[1]));

  const planeOf = (hang: HangExtent, p: number): number =>
    lerp(hang.top - 0.15, hang.bottom - 0.6, sliceOf(p));

  const liftOf = (p: number): number =>
    Math.floor(progressIn(p, SLICE[0], SLICE[1]) / LIFT_EVERY) * LIFT_STEP;

  const writeCloseBox = (hang: HangExtent, plane: number): void => {
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    for (const turned of hang.points) {
      if (turned.y >= plane - 1) {
        minX = Math.min(minX, turned.x);
        maxX = Math.max(maxX, turned.x);
      }
    }
    if (!Number.isFinite(minX)) {
      minX = -CLOSE_MIN_WIDTH / 2;
      maxX = CLOSE_MIN_WIDTH / 2;
    }
    const halfX = Math.max(CLOSE_MIN_WIDTH / 2, (maxX - minX) / 2 + CLOSE_MARGIN_SIDE);
    const low = plane - CLOSE_MARGIN_BELOW;
    const high = hang.top + PLATE_SPAN + 1.5;
    setVec(closeCentre, (minX + maxX) / 2, (low + high) / 2, 0);
    setVec(closeHalf, halfX, (high - low) / 2, CLOSE_DEPTH);
  };

  const writePlateBox = (hang: HangExtent): void => {
    const high = hang.top + PLATE_SPAN;
    setVec(plateCentre, 0, (hang.bottom + high) / 2, -PLATE_PITCH_Z / 2);
    setVec(plateHalf, PLATE_WIDTH / 2, (high - hang.bottom) / 2 + 2, PLATE_PITCH_Z / 2 + 6);
  };

  const ensureProps = (): void => {
    const metal = kit.rig.metal();
    if (metal !== null && !plate.hasAnchors()) {
      plate.prepareAnchors(metal, HANG);
    }
    const lod = kit.assets.model('06-lod');
    if (lod !== null) {
      plate.attachLod(lod.scene);
    }
    if (failures === null) {
      const model = kit.assets.model('02');
      if (model !== null) {
        failures = createPrintFailures(model.scene, kit.rig.shared, kit.rig.clip);
        props.add(failures.group);
        kit.warmUp();
      }
    }
  };

  const updateFailures = (p: number): void => {
    if (failures === null) {
      return;
    }
    failures.group.visible = p < SETTING;
    const clean = p >= CLEAN_AT;
    for (const failed of failures.all) {
      const flicker = p > failed.until - 0.014 && Math.sin(p * 900) > 0;
      failed.holder.visible = !clean && p >= failed.from && p < failed.until && !flicker;
    }
    if (clean) {
      failures.stuck.holder.visible = true;
    }
    failures.stuck.material.uniforms.uCutOn.value = clean ? 0 : 1;
  };

  const bloom = { x: 0, width: 0 };

  const writeBloom = (plane: number): void => {
    bloom.x = 0;
    bloom.width = 0;
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    for (const source of kit.rig.outline()) {
      point.copy(source).applyMatrix4(kit.rig.root.matrixWorld);
      if (Math.abs(point.y - plane) < 2.5) {
        minX = Math.min(minX, point.x);
        maxX = Math.max(maxX, point.x);
      }
    }
    if (Number.isFinite(minX)) {
      bloom.x = (minX + maxX) / 2;
      bloom.width = Math.max(4, maxX - minX);
    }
  };

  return {
    id: 'print',
    requires: ['02', '06', '06-lod'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.visible = false;
      plate.group.visible = false;
    },
    dispose: () => {
      props.removeFromParent();
      plate.group.removeFromParent();
      plate.dispose();
      failures?.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      const setting = frame.active && p >= SETTING && p < CUT;
      plate.group.visible = setting;
      if (!frame.active) {
        return;
      }
      ensureProps();
      updateFailures(p);
      if (!setting) {
        return;
      }
      const hang = hangExtent();
      const lift = liftOf(p);
      const plane = planeOf(hang, p);
      const slice = sliceOf(p);
      const slicing = slice < 1;
      const overview = smoothstep(OVERVIEW[0], OVERVIEW[1], p);
      const blinkPhase = progressIn(p, BLINK[0], BLINK[1]);
      const blink =
        blinkPhase > 0 && blinkPhase < 1 ? Math.max(0, Math.sin(blinkPhase * Math.PI * 6)) : 0;
      const fall = progressIn(p, FALL[0], FALL[1]);
      const wash = Math.sin(Math.PI * progressIn(p, WASH[0], WASH[1]));
      if (slicing) {
        kit.rig.clip.normal.set(0, 1, 0);
        kit.rig.clip.constant = -plane;
      }
      for (const uniforms of sliceUniforms) {
        if (slicing) {
          setSlice(uniforms, plane, SLICE_LIGHT, CAP_LIGHT);
        }
        uniforms.uLayerAmp.value = 0.06;
        uniforms.uLayerH.value = 0.22;
        uniforms.uLayerAxis.value.set(1, 0, 0);
        uniforms.uPulse.value = 0.3 * wash;
        uniforms.uPulseColor.value.copy(WASH_VIOLET);
      }
      const broom = plate.broomMaterial.uniforms;
      broom.uRimAmount.value = 0.55 * overview;
      broom.uRimColor.value.copy(BROOM_RIM);
      kit.rig.surface.uniforms.uRimAmount.value = 0.4 * overview;
      kit.rig.surface.uniforms.uRimColor.value.copy(BROOM_RIM);
      if (slicing) {
        writeBloom(plane);
      } else {
        bloom.width = 0;
      }
      plate.update({
        pinMatrix: kit.rig.root.matrixWorld,
        top: hang.top + lift,
        plane,
        overview,
        blink,
        fall,
        showSheet: slicing,
        sheetGlow: slicing ? 1 - overview * 0.4 : 0,
        bloomX: bloom.x,
        bloomWidth: bloom.width,
      });
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      resetCamera(camera);
      if (p < SETTING) {
        const clean = smoothstep(CLEAN_AT, CLEAN_AT + 0.012, p);
        const turn = lerp(-14 * DEG, 14 * DEG, progressIn(p, CLEAN_AT, 0.2));
        camera.box = 1 - clean;
        const stuckFrame = p < STUCK_UNTIL;
        copyVec(camera.boxHalf, stuckFrame ? STUCK_HALF : FAILURE_HALF);
        setVec(camera.boxCentre, stuckFrame ? STUCK_CENTRE_X : 0, 0, 0);
        camera.dolly = lerp(desktop ? 1.05 : 1.22, desktop ? 1.15 : 1.12, clean);
        copyVec(pin.rotation, FRONT);
        setVec(pin.position, 0, 0, 0);
        setVec(pin.spin, 0, turn * clean, 0);
        return {
          camera,
          pin,
          enamel: { fill: 0, opacity: 1, lift: 0 },
          models: NOTHING,
          envIntensity: lerp(0.95, 1, clean),
          envTurn: lerp(-0.2, 0.5, p / SETTING),
          key: lerp(1.8, 1.6, clean),
          rim: 1.5,
          stageLight: lerp(0.6, 1.1, clean),
          stageOpacity: smoothstep(0, 0.02, p) * (1 - smoothstep(SETTING - 0.012, SETTING, p)),
        };
      }
      if (p >= CUT) {
        copyVec(pin.rotation, HERO_ROTATION);
        setVec(pin.position, 0, 0, 0);
        setVec(pin.spin, 0, 0, 0);
        return {
          camera,
          pin,
          surface: SURFACES.printedGrey,
          enamel: { fill: 0, opacity: 1, lift: 0 },
          models: ONLY_06,
          envIntensity: 0.9,
          envTurn: 0.4,
          key: 1.3,
          rim: 1.4,
          stageLight: 0.7,
          stageOpacity: 1 - smoothstep(0.975, 1, p),
        };
      }
      const hang = hangExtent();
      const overview = easeInOutCubic(smoothstep(OVERVIEW[0], OVERVIEW[1], p));
      const lift = liftOf(p);
      const wash = Math.sin(Math.PI * progressIn(p, WASH[0], WASH[1]));
      writeCloseBox(hang, planeOf(hang, p));
      writePlateBox(hang);
      camera.box = 1;
      camera.boxWorld = 1;
      lerpVec(camera.boxCentre, closeCentre, plateCentre, overview);
      lerpVec(camera.boxHalf, closeHalf, plateHalf, overview);
      camera.dolly = lerp(1, desktop ? 0.9 : 0.84, overview);
      camera.elevation = lerp(-17 * DEG, desktop ? -32 * DEG : -38 * DEG, overview);
      camera.azimuth = lerp(16 * DEG, desktop ? 18 * DEG : 24 * DEG, overview);
      lerpRect(
        rect,
        stageRectOf('top', frame.viewport),
        desktop ? DESKTOP_PLATE_RECT : stageRectOf('top', frame.viewport),
        overview,
      );
      copyVec(pin.rotation, HANG);
      setVec(pin.position, 0, lift, 0);
      setVec(pin.spin, 0, 0, 0);
      return {
        camera,
        pin,
        surface: SURFACES.printedGrey,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        rect,
        models: ONLY_06,
        envIntensity: lerp(0.8, 0.35, wash) * lerp(1, 0.85, overview),
        envTurn: lerp(0.1, 0.7, p),
        key: lerp(1.4, 1.1, overview),
        rim: lerp(1.3, 1.8, overview),
        stageLight: lerp(0.5, 0.3, overview),
        stageOpacity: smoothstep(SETTING, SETTING + 0.012, p),
      };
    },
  };
};
