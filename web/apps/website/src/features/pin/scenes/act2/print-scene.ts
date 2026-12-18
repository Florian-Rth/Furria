import type { Vector3 } from 'three';
import { Color, Euler, Quaternion, Vector3 as ThreeVector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import { modelWeights, stageRectOf } from '../../engine/pose';
import type { MutableVec3 } from '../../engine/pose-scratch';
import {
  cameraScratch,
  copyVec,
  lerpVec,
  pinScratch,
  resetCamera,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { Vec3 } from '../../engine/vec';
import type { PrintPlate } from '../../stage/print-plate';
import {
  createPrintPlate,
  PLATE_DEPTH,
  PLATE_FRONT,
  PLATE_GAP,
  PLATE_THICKNESS,
  PLATE_WIDTH,
  setSlice,
} from '../../stage/print-plate';
import { createResinDrips } from '../../stage/resin-drips';
import {
  createResinPrinter,
  RESIN_Y,
  VAT_CENTRE_Z,
  VAT_FLOOR_Y,
  VAT_TOP_Y,
} from '../../stage/resin-printer';
import type { SurfaceLook } from '../../stage/surfaces';
import type { UberUniforms } from '../../stage/uber-chunk';

const ONLY_06 = modelWeights(['06']);
const HANG: Vec3 = [-12 * DEG, 20 * DEG, 125 * DEG];
const FADE_IN: readonly [number, number] = [0, 0.035];
const ESTABLISH: readonly [number, number] = [0, 0.1];
const HOOD: readonly [number, number] = [0.045, 0.14];
const TO_VAT: readonly [number, number] = [0.07, 0.2];
const DESCENT: readonly [number, number] = [0.085, 0.2];
const TO_CLOSE: readonly [number, number] = [0.18, 0.24];
const SCREEN_ON: readonly [number, number] = [0.19, 0.24];
const PRINT: readonly [number, number] = [0.24, 0.6];
const SCREEN_OFF: readonly [number, number] = [0.6, 0.635];
const LIFT: readonly [number, number] = [0.62, 0.76];
const TO_MEDIUM: readonly [number, number] = [0.62, 0.76];
const DRIPS_IN: readonly [number, number] = [0.66, 0.72];
const TO_PLATE: readonly [number, number] = [0.75, 0.9];
const FADE_OUT: readonly [number, number] = [0.975, 1];
const LAYERS = 40;
const DESCENT_FROM = 170;
const LIFT_CLEAR = 44;
const TIP_SPREAD = 10;
const TIP_BAND = 8;
const WET_PRINT: SurfaceLook = {
  color: [0.2, 0.212, 0.235],
  metalness: 0,
  roughness: 0.09,
  envIntensity: 1.3,
};
const SLICE_LIGHT = new Color(1.4, 0.9, 2.6);
const CAP_LIGHT = new Color(1.1, 0.75, 2.2);
const UV_PULSE = new Color(0.4, 0.22, 1);
const WET_RIM = new Color(1, 0.9, 0.78);
const sliceLight = new Color();
const capLight = new Color();

interface FrameBox {
  centre: MutableVec3;
  half: MutableVec3;
}

interface HangExtent {
  top: number;
  bottom: number;
  minX: number;
  maxX: number;
  points: readonly Vector3[];
  tips: readonly Vector3[];
}

const boxOf = (centre: Vec3, half: Vec3): FrameBox => ({
  centre: [centre[0], centre[1], centre[2]],
  half: [half[0], half[1], half[2]],
});

const WIDE = boxOf([0, 112, -30], [100, 116, 60]);
const VAT = boxOf([0, 60, VAT_CENTRE_Z], [100, 80, 52]);

const blendBox = (into: FrameBox, to: FrameBox, amount: number): void => {
  lerpVec(into.centre, into.centre, to.centre, amount);
  lerpVec(into.half, into.half, to.half, amount);
};

const tipsOf = (points: readonly Vector3[], bottom: number): Vector3[] => {
  const low = points.filter((point) => point.y < bottom + TIP_BAND);
  const first = low.reduce<Vector3 | null>(
    (best, point) => (best === null || point.y < best.y ? point : best),
    null,
  );
  if (first === null) {
    return [];
  }
  const second = low
    .filter((point) => Math.abs(point.x - first.x) > TIP_SPREAD)
    .reduce<Vector3 | null>(
      (best, point) => (best === null || point.y < best.y ? point : best),
      null,
    );
  return second === null ? [first.clone()] : [first.clone(), second.clone()];
};

export const createPrintScene: SceneFactory = (kit) => {
  const plate: PrintPlate = createPrintPlate(kit.rig.shared, kit.rig.clip);
  const printer = createResinPrinter(kit.rig.shared, kit.rig.clip);
  const drips = createResinDrips(kit.rig.shared, kit.rig.clip);
  plate.group.visible = false;
  printer.group.visible = false;
  kit.scene.add(plate.group, printer.group, drips.group);
  let extent: HangExtent | null = null;
  let extentSource: readonly Vector3[] | null = null;
  let warmed = false;
  const camera = cameraScratch();
  const pin = pinScratch();
  const box: FrameBox = boxOf([0, 0, 0], [1, 1, 1]);
  const close: FrameBox = boxOf([0, 0, 0], [1, 1, 1]);
  const medium: FrameBox = boxOf([0, 0, 0], [1, 1, 1]);
  const overview: FrameBox = boxOf([0, 0, 0], [1, 1, 1]);
  const point = new ThreeVector3();
  const layerAxis = new ThreeVector3(0, 1, 0).applyQuaternion(
    new Quaternion().setFromEuler(new Euler(HANG[0], HANG[1], HANG[2])).invert(),
  );
  const printUniforms: UberUniforms[] = [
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
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    for (const turned of points) {
      top = Math.max(top, turned.y);
      bottom = Math.min(bottom, turned.y);
      minX = Math.min(minX, turned.x);
      maxX = Math.max(maxX, turned.x);
    }
    extent = { top, bottom, minX, maxX, points, tips: tipsOf(points, bottom) };
    extentSource = outline;
    return extent;
  };

  const sliceOf = (p: number): number => progressIn(p, PRINT[0], PRINT[1]);

  const planeOf = (hang: HangExtent, s: number): number =>
    lerp(hang.top + PLATE_GAP - 0.02, hang.bottom - 0.4, s);

  const liftOf = (hang: HangExtent): number =>
    RESIN_Y + LIFT_CLEAR - (VAT_FLOOR_Y - planeOf(hang, 1) + hang.bottom);

  const pinYOf = (hang: HangExtent, p: number): number => {
    const descent = easeInOutSine(progressIn(p, DESCENT[0], DESCENT[1]));
    const high = DESCENT_FROM - hang.top - PLATE_GAP;
    const rest = VAT_FLOOR_Y - planeOf(hang, sliceOf(p));
    const lift = easeInOutCubic(progressIn(p, LIFT[0], LIFT[1]));
    return lerp(high, rest, descent) + liftOf(hang) * lift;
  };

  const plateTopOf = (hang: HangExtent, pinY: number): number =>
    pinY + hang.top + PLATE_GAP + PLATE_THICKNESS;

  const flashOf = (p: number): number => {
    const on = smoothstep(SCREEN_ON[0], SCREEN_ON[1], p) * (1 - smoothstep(...SCREEN_OFF, p));
    const layer = (sliceOf(p) * LAYERS) % 1;
    const exposure = smoothstep(0, 0.07, layer) * (1 - smoothstep(0.42, 0.52, layer));
    const printing = p > PRINT[0] && p < PRINT[1] ? exposure : 0;
    return on * (0.22 + 0.78 * printing);
  };

  const writeClose = (hang: HangExtent, pinY: number): void => {
    const top = plateTopOf(hang, pinY) - PLATE_THICKNESS;
    const low = RESIN_Y - 10;
    const high = Math.max(low + 20, top + 2);
    const halfX = (hang.maxX - hang.minX) / 2 + 7;
    setVec(close.centre, (hang.minX + hang.maxX) / 2, (low + high) / 2, 0);
    setVec(close.half, halfX, (high - low) / 2, 10);
  };

  const writeMedium = (hang: HangExtent, pinY: number): void => {
    const top = plateTopOf(hang, pinY);
    const low = RESIN_Y - 6;
    setVec(medium.centre, (hang.minX + hang.maxX) / 2, (low + top + 6) / 2, -10);
    setVec(medium.half, 84, (top + 6 - low) / 2, 24);
  };

  const writeOverview = (hang: HangExtent, pinY: number): void => {
    const top = plateTopOf(hang, pinY) + 14;
    const low = VAT_TOP_Y - 4;
    setVec(overview.centre, 0, (low + top) / 2, PLATE_FRONT - PLATE_DEPTH / 2);
    setVec(overview.half, PLATE_WIDTH / 2 - 12, (top - low) / 2, PLATE_DEPTH / 2);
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
    const hang = hangExtent();
    if (hang.tips.length > 0) {
      drips.setTips(hang.tips);
    }
    if (!warmed) {
      warmed = true;
      kit.warmUp();
    }
  };

  const bloom = { x: 0, width: 0 };

  const writeBloom = (plane: number): void => {
    bloom.x = 0;
    bloom.width = 10;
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
      bloom.width = Math.max(8, maxX - minX);
    }
  };

  const hide = (): void => {
    plate.group.visible = false;
    printer.group.visible = false;
    drips.group.visible = false;
  };

  return {
    id: 'print',
    requires: ['06', '06-lod'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: hide,
    dispose: () => {
      plate.group.removeFromParent();
      printer.group.removeFromParent();
      drips.group.removeFromParent();
      plate.dispose();
      printer.dispose();
      drips.dispose();
    },
    update: (frame) => {
      if (!frame.active) {
        hide();
        return;
      }
      ensureProps();
      plate.group.visible = true;
      printer.group.visible = true;
      const p = frame.progress;
      const hang = hangExtent();
      const s = sliceOf(p);
      const pinY = pinYOf(hang, p);
      const clipAt = pinY + planeOf(hang, s);
      const flash = flashOf(p);
      const printing = p > SCREEN_ON[0] && p < SCREEN_OFF[1];
      const drip = smoothstep(DRIPS_IN[0], DRIPS_IN[1], p) * (1 - smoothstep(...FADE_OUT, p));
      kit.rig.clip.normal.set(0, 1, 0);
      kit.rig.clip.constant = -clipAt;
      plate.broomMaterial.setLook(WET_PRINT, WET_PRINT, 0);
      plate.supportMaterial.setLook(WET_PRINT, WET_PRINT, 0);
      sliceLight.copy(SLICE_LIGHT).multiplyScalar(flash);
      capLight.copy(CAP_LIGHT).multiplyScalar(0.3 + flash);
      for (const uniforms of printUniforms) {
        if (printing) {
          setSlice(uniforms, clipAt, sliceLight, capLight);
        }
        uniforms.uLayerAmp.value = 0.03;
        uniforms.uLayerH.value = 0.3;
        uniforms.uLayerAxis.value.copy(layerAxis);
        uniforms.uPulse.value = 0.06 * flash;
        uniforms.uPulseColor.value.copy(UV_PULSE);
        uniforms.uRimAmount.value = 0.16;
        uniforms.uRimColor.value.copy(WET_RIM);
      }
      if (printing) {
        writeBloom(clipAt);
      }
      plate.update({
        pinMatrix: kit.rig.root.matrixWorld,
        top: hang.top + pinY,
        glow: printing ? flash : 0,
        glowY: RESIN_Y + 0.25,
        glowX: bloom.x,
        glowWidth: bloom.width,
      });
      printer.update({
        plateTop: plateTopOf(hang, pinY),
        hood: easeInOutSine(progressIn(p, HOOD[0], HOOD[1])),
        edge: lerp(0.4, 1, smoothstep(0, 0.08, p)) * lerp(1, 0.7, smoothstep(...TO_CLOSE, p)),
        flash,
        rim: 0.22,
      });
      drips.update({ time: frame.time, amount: drip, pinY, surfaceY: RESIN_Y });
    },
    pose: (frame) => {
      const p = frame.progress;
      const hang = hangExtent();
      const pinY = pinYOf(hang, p);
      writeClose(hang, pinY);
      writeMedium(hang, pinY);
      writeOverview(hang, pinY);
      copyVec(box.centre, WIDE.centre);
      copyVec(box.half, WIDE.half);
      const toVat = easeInOutCubic(progressIn(p, TO_VAT[0], TO_VAT[1]));
      const toClose = easeInOutCubic(progressIn(p, TO_CLOSE[0], TO_CLOSE[1]));
      const toMedium = easeInOutCubic(progressIn(p, TO_MEDIUM[0], TO_MEDIUM[1]));
      const toPlate = easeInOutCubic(progressIn(p, TO_PLATE[0], TO_PLATE[1]));
      const drift = easeInOutSine(progressIn(p, TO_PLATE[1], 1));
      const growth = sliceOf(p);
      blendBox(box, VAT, toVat);
      blendBox(box, close, toClose);
      blendBox(box, medium, toMedium);
      blendBox(box, overview, toPlate);
      resetCamera(camera);
      camera.box = 1;
      camera.boxWorld = 1;
      copyVec(camera.boxCentre, box.centre);
      copyVec(camera.boxHalf, box.half);
      camera.dolly = lerp(1.1, 1, easeInOutSine(progressIn(p, ...ESTABLISH)));
      let azimuth = lerp(34 * DEG, 28 * DEG, easeInOutSine(progressIn(p, ...ESTABLISH)));
      azimuth = lerp(azimuth, 22 * DEG, toVat);
      azimuth = lerp(azimuth, lerp(14 * DEG, 20 * DEG, growth), toClose);
      azimuth = lerp(azimuth, 26 * DEG, toMedium);
      azimuth = lerp(azimuth, lerp(32 * DEG, 38 * DEG, drift), toPlate);
      let elevation = 9 * DEG;
      elevation = lerp(elevation, 20 * DEG, toVat);
      elevation = lerp(elevation, lerp(14 * DEG, 12 * DEG, growth), toClose);
      elevation = lerp(elevation, 15 * DEG, toMedium);
      elevation = lerp(elevation, lerp(11 * DEG, 9 * DEG, drift), toPlate);
      camera.azimuth = azimuth;
      camera.elevation = elevation;
      copyVec(pin.rotation, HANG);
      setVec(pin.position, 0, pinY, 0);
      setVec(pin.spin, 0, 0, 0);
      pin.scale = 1;
      const close01 = toClose * (1 - toPlate);
      return {
        camera,
        pin,
        rect: stageRectOf('split', frame.viewport),
        surface: WET_PRINT,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: ONLY_06,
        envIntensity: lerp(0.3, 0.6, close01) + 0.35 * toPlate,
        envTurn: lerp(-0.6, 1.4, p),
        key: lerp(0.7, 1.3, smoothstep(...TO_VAT, p)) + 0.3 * toPlate,
        rim: 1.4,
        stageLight: lerp(0.15, 0.3, close01) + 0.25 * toPlate,
        stageOpacity: smoothstep(...FADE_IN, p) * (1 - smoothstep(...FADE_OUT, p)),
      };
    },
  };
};
