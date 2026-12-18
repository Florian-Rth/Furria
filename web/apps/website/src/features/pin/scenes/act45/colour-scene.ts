import { Box3, CatmullRomCurve3, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import { HERO_ROTATION, isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import {
  cameraScratch,
  lerpRect,
  pinScratch,
  rectScratch,
  resetCamera,
  setVec,
} from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import { ENAMEL_CLEARCOAT_ENV } from '../../stage/enamel';
import { createMonumentNumeral } from '../../stage/monument-numeral';
import type { Needle } from '../../stage/needle';
import { createNeedle } from '../../stage/needle';
import type { EnamelPocket } from '../../stage/pin-rig';
import { SURFACES, WHITE_FILL_ORDERS } from '../../stage/surfaces';
import { COLOUR_TO_EXPLODE_DOLLY, colourFinaleRectOf } from './act45-handoff';
import type { MonumentColumn, MonumentSpot } from './screen-anchor';
import { fitMonumentSpot, placeOnScreen } from './screen-anchor';

const ONLY_06 = modelWeights(['06']);
const FIELD_COUNT = 18;
const BRISTLE_FIELDS = 10;
const BRISTLE_FROM = 0.05;
const BRISTLE_WINDOW = 0.055;
const HANDLE_START = 0.6;
const HANDLE_WINDOW = 0.025;
const APPROACH = 0.28;
const CONTACT = 0.32;
const FLOW_END = 0.8;
const LIFT_FROM = 0.8;
const HOVER_MM = 3.2;
const FLOW_OVERSHOOT = 1.22;
const NEEDLE_LEAN = new Vector3(0.42, 0.5, 0.76).normalize();
const NEEDLE_UP = new Vector3(0, 1, 0);
const WET_SHARE = 0.4;
const DRY_FROM = 0.7;
const WET_CLEARCOAT = 1.4;
const GRAZE_ELEVATION = 24 * DEG;
const FREE_OUT: readonly [number, number] = [0.79, 0.86];
const NEEDLE_FROM = 0.02;
const NEEDLE_ENTRY = 0.045;
const NEEDLE_GONE = 0.82;
const NEEDLE_EXIT_MM = 40;
const MONUMENT_MM = 10;
const MONUMENT_BEHIND = 70;
const PHONE_MONUMENT = { x: 0.5, y: 0.14, height: 0.15 } as const;
const DESKTOP_MONUMENT = { x: 0.25, y: 0.38, height: 0.13 } as const;
const PHONE_TILT = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -8 * DEG);
const DESKTOP_TILT = new Quaternion().setFromEuler(new Euler(-18 * DEG, 14 * DEG, 0));
const DESKTOP_COLUMN: MonumentColumn = { left: 1 / 12, width: 4 / 12 };
const PHONE_DISTANCE = 44;
const DESKTOP_DISTANCE = 42;
const FIELD_PULL = 0.28;
const SWAY = 22 * DEG;
const SWAY_FROM = 0.84;
const HANDLE_DISTANCE = 0.8;
const EYE_DIRECTION = new Vector3(-0.16, -0.34, 1).normalize();

interface FieldTiming {
  start: number;
  end: number;
}

interface FieldShape {
  centre: Vector3;
  reach: number;
  top: number;
}

const timingOf = (index: number): FieldTiming => {
  if (index < BRISTLE_FIELDS) {
    const start = BRISTLE_FROM + index * BRISTLE_WINDOW;
    return { start, end: start + BRISTLE_WINDOW };
  }
  const start = HANDLE_START + (index - BRISTLE_FIELDS) * HANDLE_WINDOW;
  return { start, end: start + HANDLE_WINDOW };
};

const TIMINGS: readonly FieldTiming[] = Array.from({ length: FIELD_COUNT }, (_, index) =>
  timingOf(index),
);

export const COLOUR_NEEDLE_READY = NEEDLE_ENTRY;

export const COLOUR_POCKET_P: readonly number[] = TIMINGS.map(
  (timing) => timing.start + (timing.end - timing.start) * FLOW_END,
);

const fieldIndexOf = (p: number): number => {
  for (let index = FIELD_COUNT - 1; index >= 0; index -= 1) {
    if (p >= (TIMINGS[index]?.start ?? 0)) {
      return index;
    }
  }
  return 0;
};

const shapeOf = (pocket: EnamelPocket, pinInverse: Matrix4): FieldShape => {
  const box = new Box3();
  const point = new Vector3();
  const position = pocket.mesh.geometry.getAttribute('position');
  pocket.mesh.updateWorldMatrix(true, false);
  for (let index = 0; index < position.count; index += 1) {
    point
      .fromBufferAttribute(position, index)
      .applyMatrix4(pocket.mesh.matrixWorld)
      .applyMatrix4(pinInverse);
    box.expandByPoint(point);
  }
  const centre = box.getCenter(new Vector3());
  const size = box.getSize(new Vector3());
  return { centre, reach: Math.hypot(size.x, size.y) / 2, top: box.max.z };
};

export const createColourScene: SceneFactory = (kit) => {
  const needle: Needle = createNeedle(kit.rig.shared, kit.rig.clip);
  needle.group.visible = false;
  kit.rig.root.add(needle.group);
  const monument = createMonumentNumeral({
    height: MONUMENT_MM,
    look: SURFACES.gold,
    shared: kit.rig.shared,
    clip: kit.rig.clip,
  });
  monument.setText('1.800');
  monument.setFade(0);
  kit.scene.add(monument.mesh);
  const pinInverse = new Matrix4();
  let shapes: FieldShape[] = [];
  let curve: CatmullRomCurve3 | null = null;
  const camera = cameraScratch();
  const pin = pinScratch();
  const rect = rectScratch();
  const fitted: MonumentSpot = { x: 0, y: 0, height: 0 };
  const look = new Vector3();
  const eye = new Vector3();
  const tipAt = new Vector3();
  const centre = new Vector3();
  const lean = new Quaternion().setFromUnitVectors(NEEDLE_UP, NEEDLE_LEAN);

  const ensureShapes = (): boolean => {
    const pockets = kit.rig.pockets();
    if (pockets.length !== FIELD_COUNT) {
      return false;
    }
    if (shapes.length === FIELD_COUNT && curve !== null) {
      return true;
    }
    kit.rig.syncMatrices();
    pinInverse.copy(kit.rig.root.matrixWorld).invert();
    shapes = pockets.map((pocket) => shapeOf(pocket, pinInverse));
    const bristleCentre = new Vector3();
    for (const shape of shapes.slice(0, BRISTLE_FIELDS)) {
      bristleCentre.add(shape.centre);
    }
    bristleCentre.divideScalar(BRISTLE_FIELDS);
    const points = shapes
      .slice(0, BRISTLE_FIELDS)
      .map((shape) => shape.centre.clone().lerp(bristleCentre, FIELD_PULL).setZ(1));
    const neck = shapes[BRISTLE_FIELDS]?.centre ?? new Vector3(-4, 0, 1);
    const tip = shapes[FIELD_COUNT - 1]?.centre ?? new Vector3(-19, 0, 1);
    points.push(new Vector3(neck.x + 3, neck.y * 0.3, 1), new Vector3(tip.x, tip.y * 0.3, 1));
    curve = new CatmullRomCurve3(points, false, 'centripetal');
    return true;
  };

  const curveAt = (p: number, into: Vector3): Vector3 => {
    if (curve === null) {
      return into.set(10, 0, 1);
    }
    const bristleSpan = BRISTLE_FIELDS - 1;
    const segments = BRISTLE_FIELDS + 1;
    let u: number;
    if (p < HANDLE_START) {
      const position = Math.max(0, (p - BRISTLE_FROM) / BRISTLE_WINDOW - 0.5);
      u = Math.min(position, bristleSpan) / segments;
    } else {
      const handle = smoothstep(HANDLE_START - 0.02, HANDLE_START + 0.03, p);
      const glide = progressIn(p, HANDLE_START, HANDLE_START + HANDLE_WINDOW * 8);
      u = (bristleSpan + handle + glide) / segments;
    }
    return curve.getPoint(Math.min(1, u), into);
  };

  const writeFields = (p: number): void => {
    const pockets = kit.rig.pockets();
    pockets.forEach((pocket, index) => {
      const timing = TIMINGS[index];
      const shape = shapes[index];
      if (timing === undefined || shape === undefined) {
        return;
      }
      const q = progressIn(p, timing.start, timing.end);
      const flowing = q >= CONTACT && q < 1;
      pocket.wrapper.visible = q >= CONTACT;
      const uniforms = pocket.enamel.uniforms;
      if (!flowing) {
        uniforms.uClearcoatEnv.value = ENAMEL_CLEARCOAT_ENV;
        return;
      }
      const spread = easeOutCubic(progressIn(q, CONTACT, FLOW_END));
      uniforms.uFlowOn.value = 1;
      uniforms.uFlowCentre.value.copy(shape.centre);
      uniforms.uFlowRadius.value = 0.05 + shape.reach * FLOW_OVERSHOOT * spread;
      uniforms.uFlowWet.value = 1 - smoothstep(DRY_FROM, 1, q);
      uniforms.uClearcoatEnv.value = lerp(
        WET_CLEARCOAT,
        ENAMEL_CLEARCOAT_ENV,
        smoothstep(DRY_FROM, 1, q),
      );
      uniforms.uFlowColor.value.copy(uniforms.uFromColor.value).multiplyScalar(WET_SHARE);
    });
  };

  const writeNeedle = (p: number): void => {
    const index = fieldIndexOf(p);
    const timing = TIMINGS[index];
    const shape = shapes[index];
    const previous = shapes[Math.max(0, index - 1)];
    if (timing === undefined || shape === undefined || previous === undefined) {
      return;
    }
    const q = progressIn(p, timing.start, timing.end);
    const travel = easeInOutCubic(progressIn(q, 0, APPROACH * 0.8));
    const down = smoothstep(APPROACH * 0.5, CONTACT, q);
    const up = smoothstep(LIFT_FROM, 1, q);
    const hover = index === 0 && p < 0.001 ? 1 : 1 - down * (1 - up);
    tipAt.copy(previous.centre).lerp(shape.centre, index === 0 ? 1 : travel);
    tipAt.z =
      shape.top +
      0.05 +
      HOVER_MM * hover +
      NEEDLE_EXIT_MM *
        (smoothstep(0.78, NEEDLE_GONE, p) + 1 - smoothstep(NEEDLE_FROM, NEEDLE_ENTRY, p));
    needle.tip.position.copy(tipAt);
    needle.tip.quaternion.copy(lean);
    const loaded = smoothstep(0, 0.18, q) * (1 - smoothstep(CONTACT, CONTACT + 0.18, q));
    needle.setDrop(
      WHITE_FILL_ORDERS.has(index + 1),
      index === 0 ? Math.max(loaded, 1 - down) : loaded,
    );
  };

  return {
    id: 'colour',
    requires: ['06'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      needle.group.visible = false;
      monument.setFade(0);
      for (const pocket of kit.rig.pockets()) {
        pocket.enamel.uniforms.uClearcoatEnv.value = ENAMEL_CLEARCOAT_ENV;
      }
    },
    dispose: () => {
      needle.group.removeFromParent();
      needle.dispose();
      monument.mesh.removeFromParent();
      monument.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      if (!frame.active || !ensureShapes()) {
        needle.group.visible = false;
        monument.setFade(0);
        return;
      }
      writeFields(p);
      needle.group.visible = p > NEEDLE_FROM && p < NEEDLE_GONE;
      writeNeedle(p);
      monument.setFade(smoothstep(0.84, 0.9, p));
      if (monument.mesh.visible) {
        const desktop = isDesktop(frame.viewport);
        const spot = fitMonumentSpot(
          desktop ? DESKTOP_MONUMENT : PHONE_MONUMENT,
          monument.width(),
          MONUMENT_MM,
          kit.camera.aspect,
          fitted,
          desktop ? DESKTOP_COLUMN : undefined,
        );
        centre.setFromMatrixPosition(kit.rig.root.matrixWorld);
        const rise = lerp(0.05, 0, easeOutCubic(progressIn(p, 0.84, 0.94)));
        placeOnScreen(
          kit.camera,
          monument.mesh,
          centre,
          spot.x,
          spot.y + rise,
          MONUMENT_BEHIND,
          spot.height,
          MONUMENT_MM,
        );
        monument.mesh.quaternion.multiply(desktop ? DESKTOP_TILT : PHONE_TILT);
      }
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      ensureShapes();
      curveAt(p, look);
      const handle = smoothstep(HANDLE_START - 0.03, HANDLE_START + 0.04, p);
      const distance =
        (desktop ? DESKTOP_DISTANCE : PHONE_DISTANCE) * lerp(1, HANDLE_DISTANCE, handle);
      eye.copy(EYE_DIRECTION).multiplyScalar(distance).add(look);
      resetCamera(camera);
      camera.dolly = lerp(1, COLOUR_TO_EXPLODE_DOLLY, smoothstep(FREE_OUT[0], 1, p));
      camera.free = 1 - easeInOutCubic(progressIn(p, FREE_OUT[0], FREE_OUT[1]));
      setVec(camera.eye, eye.x, eye.y, eye.z);
      setVec(camera.look, look.x, look.y, look.z);
      setVec(camera.up, 0, 1, 0);
      const sway = Math.sin(Math.PI * easeInOutCubic(progressIn(p, SWAY_FROM, 1))) * SWAY;
      const finale = easeInOutCubic(progressIn(p, FREE_OUT[0], FREE_OUT[1]));
      setVec(pin.position, 0, 0, 0);
      setVec(pin.rotation, HERO_ROTATION[0], HERO_ROTATION[1], HERO_ROTATION[2]);
      setVec(pin.spin, 0, sway, 0);
      pin.scale = 1;
      lerpRect(
        rect,
        stageRectOf('split', frame.viewport),
        colourFinaleRectOf(frame.viewport),
        finale,
      );
      return {
        camera,
        pin,
        rect,
        surface: SURFACES.goldHero,
        models: ONLY_06,
        enamel: { fill: 1, opacity: 1, lift: 0 },
        envTurn: 0.4 + 0.45 * Math.sin(p * Math.PI * 2) * (1 - finale),
        envIntensity: lerp(0.6, 1, finale),
        key: lerp(1.6, 1.2, finale),
        graze: 0.7 * (1 - finale),
        grazeElevation: GRAZE_ELEVATION,
        rim: lerp(2, 2.6, smoothstep(0.82, 0.92, p)),
        stageOpacity: smoothstep(0, 0.025, p),
      };
    },
  };
};
