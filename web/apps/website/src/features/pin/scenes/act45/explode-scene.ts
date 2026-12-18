import { Box3, Color, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { LabelAnchor } from '../../engine/dom-writer';
import {
  clamp01,
  DEG,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import type { IdleHandle } from '../../engine/idle';
import { onIdle } from '../../engine/idle';
import type { StageRect, Viewport } from '../../engine/pose';
import { HERO_ROTATION, isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import {
  cameraScratch,
  lerpRect,
  pinScratch,
  rectScratch,
  resetCamera,
  setVec,
} from '../../engine/pose-scratch';
import { framedY } from '../../engine/screen-frame';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { TimedPlay } from '../../engine/timed-play';
import type { PinPartLabelId } from '../../pin-content';
import { PIN_PART_LABEL_ORDER } from '../../pin-content';
import { SNAP_AT } from '../../pin-play-marks';
import type { ExplodeState, PartPivot } from '../../stage/explode-rig';
import {
  KNOLL_TILT,
  knollAmountOf,
  knollDelayOf,
  knollDepthOf,
  SNAP_LAST_DELAY,
  SNAP_PART_SECONDS,
  snapAmountOf,
  snapEaseOf,
} from '../../stage/explode-rig';
import type { KnollCaption, KnollItem } from '../../stage/knoll-plan';
import { planKnoll } from '../../stage/knoll-plan';
import { createLeaderLines } from '../../stage/leader-lines';
import { createLockFlash, RING_SECONDS } from '../../stage/lock-flash';
import { createMonumentNumeral } from '../../stage/monument-numeral';
import { SURFACES } from '../../stage/surfaces';
import { COLOUR_TO_EXPLODE_DOLLY, colourFinaleRectOf, handoffRectOf } from './act45-handoff';
import { captureGalaxy, galaxyOf } from './galaxy-stage';
import { fromScreen, pixelAt, placeOnScreen, toScreen } from './screen-anchor';

const ONLY_06 = modelWeights(['06']);
const ONLY_07 = modelWeights(['07']);
const TURN: readonly [number, number] = [0, 0.1];
const LIFT: readonly [number, number] = [0.1, 0.2];
const SWAP_AT = 0.2;
const EXPLODE: readonly [number, number] = [0.2, 0.55];
const FLAT: readonly [number, number] = [0.55, 0.68];
const HOLD: readonly [number, number] = [0.68, 0.85];
const SNAP_SECONDS = 1.2;
const SHEET_DELAY = SNAP_LAST_DELAY;
const LOCK_SECONDS = SHEET_DELAY + SNAP_PART_SECONDS;
const FLASH_SECONDS = 0.5;
const SNAP_TURN_FROM = 0.1;
const SNAP_TURN_SECONDS = 0.95;
const STAR_SECONDS = 0.12;
const STAR_COUNT = 12;
const SHEET_LIFT: readonly [number, number, number] = [0, 20, 5];
const SHEET_TILT = 12 * DEG;
const SHEET_OPACITY = 0.75;
const SHEET_GLOW = 0.28;
const PHONE_TURN = 78 * DEG;
const DESKTOP_TURN = 14 * DEG;
const PHONE_VIEW = { azimuth: 32 * DEG, elevation: 20 * DEG } as const;
const DESKTOP_VIEW = { azimuth: 35 * DEG, elevation: 20 * DEG } as const;
const PHONE_WIDE: StageRect = { x: 0.02, y: 0.03, width: 0.96, height: 0.72 };
const DESKTOP_WIDE: StageRect = { x: 0.3, y: 0.04, width: 0.68, height: 0.92 };
const SHORT_PHONE_PX = 700;
const SHORT_PHONE_FLAT: StageRect = { x: 0, y: 0.03, width: 1, height: 0.58 };
const PHONE_AXIAL = 1;
const DESKTOP_AXIAL = 0.55;
const START_DOLLY = COLOUR_TO_EXPLODE_DOLLY;
const PHONE_EXPLODE_DOLLY = 0.94;
const DESKTOP_EXPLODE_DOLLY = 0.8;
const ORBIT = 12 * DEG;
const BOX_PAD_MM = 0.8;
const MONUMENT_TILT = -8 * DEG;
const LABEL_STEP = 0.047;
const LABEL_FIRST = 0.15;
const LABEL_FADE = 0.02;
const LINE_FROM = 0.012;
const LINE_TO = 0.04;
const PHONE_LABEL_LIMIT = 4;
const LABEL_SPACING_PX = 24;
const LABEL_HALF_PX = 9;
const LABEL_MARGIN_PX = 14;
const LABEL_GAP_PX = 18;
const ELBOW_GAP_PX = 6;
const LABEL_TOP_PX = 56;
const PHONE_LABEL_FLOOR = 0.77;
const DESKTOP_LABEL_FLOOR = 0.92;
const CAPTION_PX = 24;
const CAPTION_FALLBACK_PX = 150;
const MONUMENT_MM = 10;
const MONUMENT_BEHIND = 90;
const PHONE_MONUMENT = { x: 0.5, y: 0.86, height: 0.15 } as const;
const DESKTOP_MONUMENT = { x: 0.19, y: 0.5, height: 0.3 } as const;
const GOLD_LINE = new Color(0.95, 0.72, 0.36);
const PULSE_COLOR = new Color(2.4, 1.9, 1.2);
const FLASH_SWEEP = new Color(1, 0.74, 0.4);
const HOLD_SWEEP = new Color(1, 0.82, 0.55);
const APART_SWEEP = new Color(1, 0.86, 0.6);
const APART_SWEEP_MM = 46;
const APART_SWEEP_WIDTH = 9;
const APART_SWEEP_AMOUNT = 0.6;
const APART_GRAZE = 0.45;
const APART_GRAZE_ELEVATION = 20 * DEG;
const FORWARD = new Vector3(0, 0, 1);
const X_AXIS = new Vector3(1, 0, 0);
const IDENTITY = new Quaternion();
const PIN_RADIUS_MM = 34;
const LABEL_INDEX: ReadonlyMap<PinPartLabelId, number> = new Map(
  PIN_PART_LABEL_ORDER.map((id, index) => [id, index]),
);

interface SheetPiece {
  knoll: Vector3;
  turn: Quaternion;
}

interface LabelSlot {
  id: PinPartLabelId;
  order: number;
  appear: number;
  anchorWorld: Vector3;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  anchor: LabelAnchor;
  opacity: number;
}

interface Hull {
  left: number;
  right: number;
  centre: number;
}

const flashOf = (seconds: number): number => {
  const f = (seconds - LOCK_SECONDS) / FLASH_SECONDS;
  if (f <= 0 || f >= 1) {
    return 0;
  }
  return f < 0.12 ? f / 0.12 : Math.exp(-(f - 0.12) * 5.5) * (1 - smoothstep(0.85, 1, f));
};

const bellOf = (t: number): number => Math.sin(Math.PI * clamp01(t));

export const createExplodeScene: SceneFactory = (kit) => {
  const leaders = createLeaderLines(PIN_PART_LABEL_ORDER.length, GOLD_LINE);
  leaders.group.visible = false;
  kit.scene.add(leaders.group);
  const flash = createLockFlash(STAR_COUNT);
  kit.scene.add(flash.group);
  const monument = createMonumentNumeral({
    height: MONUMENT_MM,
    look: SURFACES.gold,
    shared: kit.rig.shared,
    clip: kit.rig.clip,
  });
  monument.setText('0');
  monument.setFade(0);
  kit.scene.add(monument.mesh);
  const camera = cameraScratch();
  const pin = pinScratch();
  const rect = rectScratch();
  const state: ExplodeState = {
    explode: 0,
    knoll: 0,
    snap: 0,
    breathe: 0,
    time: 0,
    pulse: true,
    axial: PHONE_AXIAL,
  };
  let sheet: SheetPiece[] = [];
  let captions: readonly KnollCaption[] = [];
  let layoutReady = false;
  let layoutWidth = 0;
  let layoutHeight = 0;
  let layoutCaption = 0;
  let pendingLayout: IdleHandle | null = null;
  let pendingCapture: IdleHandle | null = null;
  let gridHeight = 40;
  let starParts: PartPivot[] = [];
  let kindMembers: number[][] = [];
  let snapSeconds = 0;
  let lastSnapSeconds = 0;
  let rewinding = false;
  let shownCount = -1;
  const touched: boolean[] = PIN_PART_LABEL_ORDER.map(() => false);
  const slots: LabelSlot[] = PIN_PART_LABEL_ORDER.map((id, order) => ({
    id,
    order,
    appear: LABEL_FIRST + order * LABEL_STEP,
    anchorWorld: new Vector3(),
    anchorX: 0,
    anchorY: 0,
    x: 0,
    y: 0,
    anchor: 'start',
    opacity: 0,
  }));
  const visible: LabelSlot[] = [];
  const hull: Hull = { left: 0, right: 0, centre: 0 };
  let screenX = new Float32Array(0);
  let screenY = new Float32Array(0);
  let screenR = new Float32Array(0);
  const sheetCentre = new Vector3();
  const tiltQuaternion = new Quaternion();
  const gridToPin = new Quaternion();
  const rotationQuaternion = new Quaternion();
  const partQuaternion = new Quaternion();
  const sheetQuaternion = new Quaternion();
  const rotationEuler = new Euler();
  const extent = new Matrix4();
  const bounds = new Box3();
  const point = new Vector3();
  const centreScreen = new Vector3();
  const anchorWorld = new Vector3();
  const elbowWorld = new Vector3();
  const endWorld = new Vector3();
  const elbowNow = new Vector3();
  const endNow = new Vector3();
  const pinCentre = new Vector3();
  const sweepDirection = new Vector3();
  const half = new Vector3();

  const viewOf = (viewport: Viewport): { azimuth: number; elevation: number } =>
    isDesktop(viewport) ? DESKTOP_VIEW : PHONE_VIEW;

  const turnOf = (viewport: Viewport): number => (isDesktop(viewport) ? DESKTOP_TURN : PHONE_TURN);

  const flatRectOf = (viewport: Viewport): StageRect =>
    !isDesktop(viewport) && viewport.height < SHORT_PHONE_PX
      ? SHORT_PHONE_FLAT
      : stageRectOf('split', viewport);

  const place = (
    id: PinPartLabelId,
    x: number,
    y: number,
    opacity: number,
    anchor: LabelAnchor,
  ): void => {
    const index = LABEL_INDEX.get(id) ?? 0;
    touched[index] = opacity > 0.002;
    kit.placeLabel(id, x, y, opacity, anchor);
  };

  const flushLabels = (): void => {
    PIN_PART_LABEL_ORDER.forEach((id, index) => {
      if (!touched[index]) {
        kit.placeLabel(id, 0, 0, 0, 'start');
      }
      touched[index] = false;
    });
  };

  const ensureReady = (): boolean => {
    const parts = kit.rig.parts();
    const pockets = kit.rig.pockets();
    if (parts === null || pockets.length === 0) {
      return false;
    }
    if (sheet.length === pockets.length) {
      return true;
    }
    sheetCentre.set(0, 0, 0);
    for (const pocket of pockets) {
      sheetCentre.add(pocket.home);
    }
    sheetCentre.divideScalar(pockets.length);
    sheet = pockets.map(() => ({ knoll: new Vector3(), turn: new Quaternion() }));
    starParts = [...parts.pivots]
      .sort((a, b) => b.size.x * b.size.y - a.size.x * a.size.y)
      .slice(0, STAR_COUNT);
    kindMembers = PIN_PART_LABEL_ORDER.map((id) =>
      id === 'enamel'
        ? pockets.map((_, index) => parts.pivots.length + index)
        : parts.pivots.flatMap((part, index) => (part.kind === id ? [index] : [])),
    );
    const count = parts.pivots.length + pockets.length;
    screenX = new Float32Array(count);
    screenY = new Float32Array(count);
    screenR = new Float32Array(count);
    return true;
  };

  const captionWidthOf = (): number => {
    let widest = 0;
    for (const id of PIN_PART_LABEL_ORDER) {
      widest = Math.max(widest, kit.labelWidth(id));
    }
    return widest > 0 ? widest + 12 : CAPTION_FALLBACK_PX;
  };

  const computeLayout = (width: number, height: number, caption: number): void => {
    const parts = kit.rig.parts();
    const pockets = kit.rig.pockets();
    if (parts === null || sheet.length !== pockets.length) {
      return;
    }
    const viewport = { width, height };
    const flat = flatRectOf(viewport);
    const aspect = (flat.width * width) / Math.max(1, flat.height * height);
    const items: KnollItem[] = [
      ...pockets.map(
        (pocket): KnollItem => ({
          kind: 'enamel',
          width: pocket.size.x,
          height: pocket.size.y * Math.cos(KNOLL_TILT),
          order: 0,
        }),
      ),
      ...parts.pivots.map(
        (part): KnollItem => ({
          kind: part.kind,
          width: part.knollSize.x,
          height: part.knollSize.y,
          order: part.kind === 'letters' ? part.home.x : 0,
        }),
      ),
    ];
    const layout = planKnoll(items, {
      aspect,
      heightPx: flat.height * height,
      captionPx: CAPTION_PX,
      captionWidthPx: caption,
    });
    gridToPin.setFromAxisAngle(FORWARD, -turnOf(viewport));
    tiltQuaternion.setFromAxisAngle(X_AXIS, KNOLL_TILT);
    pockets.forEach((_, index) => {
      const centre = layout.centres[index];
      const piece = sheet[index];
      if (piece === undefined) {
        return;
      }
      piece.knoll.set(centre?.[0] ?? 0, centre?.[1] ?? 0, 0).applyQuaternion(gridToPin);
      piece.turn.copy(gridToPin).multiply(tiltQuaternion);
    });
    parts.pivots.forEach((part, index) => {
      const centre = layout.centres[pockets.length + index];
      part.knoll.set(centre?.[0] ?? 0, centre?.[1] ?? 0, 0).applyQuaternion(gridToPin);
      part.knollTurn.copy(gridToPin).multiply(part.knollAlign);
    });
    captions = layout.captions;
    gridHeight = layout.height;
    layoutWidth = width;
    layoutHeight = height;
    layoutCaption = caption;
    layoutReady = true;
  };

  const ensureLayout = (viewport: Viewport, p: number): void => {
    const caption = captionWidthOf();
    const current =
      layoutReady &&
      layoutWidth === viewport.width &&
      layoutHeight === viewport.height &&
      layoutCaption === caption;
    if (current) {
      return;
    }
    const urgent = !layoutReady || p >= FLAT[0] - 0.05;
    if (urgent) {
      pendingLayout?.cancel();
      pendingLayout = null;
      computeLayout(viewport.width, viewport.height, caption);
      return;
    }
    if (pendingLayout === null) {
      const { width, height } = viewport;
      pendingLayout = onIdle(() => {
        pendingLayout = null;
        computeLayout(width, height, caption);
      });
    }
  };

  const fillState = (p: number, viewport: Viewport): ExplodeState => {
    state.explode = p < SWAP_AT ? 0 : progressIn(p, EXPLODE[0], EXPLODE[1]);
    state.knoll = progressIn(p, FLAT[0], FLAT[1]);
    state.snap = snapSeconds;
    state.axial = isDesktop(viewport) ? DESKTOP_AXIAL : PHONE_AXIAL;
    return state;
  };

  const sheetPoseOf = (index: number, p: number, into: Vector3, turn: Quaternion): void => {
    const pocket = kit.rig.pockets()[index];
    const piece = sheet[index];
    if (pocket === undefined || piece === undefined) {
      return;
    }
    const delay = knollDelayOf('enamel');
    const k = knollAmountOf(state.knoll, delay);
    const lift = easeInOutCubic(progressIn(p, LIFT[0], LIFT[1])) * (1 - k);
    const s = snapEaseOf(snapAmountOf(state.snap, SHEET_DELAY));
    turn.setFromAxisAngle(X_AXIS, -SHEET_TILT * lift);
    into
      .copy(pocket.home)
      .sub(sheetCentre)
      .applyQuaternion(turn)
      .add(sheetCentre)
      .add(point.set(SHEET_LIFT[0] * lift, SHEET_LIFT[1] * lift, SHEET_LIFT[2] * lift))
      .lerp(piece.knoll, k);
    into.z += knollDepthOf(state.knoll, delay);
    into.lerp(pocket.home, s);
    turn.slerp(piece.turn, k).slerp(IDENTITY, Math.min(1, Math.max(0, s)));
  };

  const writeSheet = (p: number, sheetFade: number): void => {
    kit.rig.enamelGroup.position.set(0, 0, 0);
    kit.rig.enamelGroup.quaternion.identity();
    kit.rig.pockets().forEach((pocket, index) => {
      sheetPoseOf(index, p, pocket.wrapper.position, pocket.wrapper.quaternion);
      const { uniforms } = pocket.enamel;
      uniforms.uPulseColor.value.setRGB(
        uniforms.uFromColor.value.r,
        uniforms.uFromColor.value.g,
        uniforms.uFromColor.value.b,
      );
      uniforms.uPulse.value = SHEET_GLOW * sheetFade;
    });
  };

  const expandBy = (centre: Vector3, size: Vector3, turn: Quaternion): void => {
    extent.makeRotationFromQuaternion(turn);
    const e = extent.elements;
    const hx = size.x / 2;
    const hy = size.y / 2;
    const hz = size.z / 2;
    half.set(
      Math.abs(e[0] ?? 0) * hx + Math.abs(e[4] ?? 0) * hy + Math.abs(e[8] ?? 0) * hz,
      Math.abs(e[1] ?? 0) * hx + Math.abs(e[5] ?? 0) * hy + Math.abs(e[9] ?? 0) * hz,
      Math.abs(e[2] ?? 0) * hx + Math.abs(e[6] ?? 0) * hy + Math.abs(e[10] ?? 0) * hz,
    );
    bounds.expandByPoint(point.copy(centre).add(half));
    bounds.expandByPoint(point.copy(centre).sub(half));
  };

  const boundsOf = (p: number): Box3 => {
    const parts = kit.rig.parts();
    bounds.makeEmpty();
    if (parts === null) {
      return bounds;
    }
    for (const part of parts.pivots) {
      parts.positionOf(part, state, pinCentre).applyQuaternion(rotationQuaternion);
      parts.turnOf(part, state, partQuaternion).premultiply(rotationQuaternion);
      expandBy(pinCentre, part.size, partQuaternion);
    }
    kit.rig.pockets().forEach((pocket, index) => {
      sheetPoseOf(index, p, pinCentre, sheetQuaternion);
      pinCentre.applyQuaternion(rotationQuaternion);
      sheetQuaternion.premultiply(rotationQuaternion);
      expandBy(pinCentre, pocket.size, sheetQuaternion);
    });
    return bounds.expandByScalar(BOX_PAD_MM);
  };

  const measureHull = (width: number, height: number): void => {
    const parts = kit.rig.parts();
    const root = kit.rig.root.matrixWorld;
    hull.left = Number.POSITIVE_INFINITY;
    hull.right = Number.NEGATIVE_INFINITY;
    let sum = 0;
    let count = 0;
    const write = (index: number, size: Vector3): void => {
      toScreen(kit.camera, point, width, height, centreScreen);
      const radius =
        (Math.max(size.x, size.y) * 0.5) / Math.max(1e-4, pixelAt(kit.camera, point, height));
      screenX[index] = centreScreen.x;
      screenY[index] = centreScreen.y;
      screenR[index] = radius;
      hull.left = Math.min(hull.left, centreScreen.x - radius);
      hull.right = Math.max(hull.right, centreScreen.x + radius);
      sum += centreScreen.x;
      count += 1;
    };
    (parts?.pivots ?? []).forEach((part, index) => {
      point.copy(part.pivot.position).applyMatrix4(root);
      write(index, part.size);
    });
    const offset = parts?.pivots.length ?? 0;
    kit.rig.pockets().forEach((pocket, index) => {
      point.copy(pocket.wrapper.position).applyMatrix4(root);
      write(offset + index, pocket.size);
    });
    hull.centre = count > 0 ? sum / count : width / 2;
  };

  const worldOfMember = (member: number, into: Vector3): Vector3 => {
    const parts = kit.rig.parts();
    const count = parts?.pivots.length ?? 0;
    if (member < count) {
      return into
        .copy(parts?.pivots[member]?.pivot.position ?? into)
        .applyMatrix4(kit.rig.root.matrixWorld);
    }
    const pocket = kit.rig.pockets()[member - count];
    return into.copy(pocket?.wrapper.position ?? into).applyMatrix4(kit.rig.root.matrixWorld);
  };

  const overlaps = (slot: LabelSlot, y: number, width: number): boolean => {
    const labelWidth = kit.labelWidth(slot.id);
    const left = slot.anchor === 'start' ? slot.x : slot.x - labelWidth;
    const right = left + labelWidth;
    for (let index = 0; index < screenX.length; index += 1) {
      const cx = Math.min(right, Math.max(left, screenX[index] ?? 0));
      const cy = Math.min(y + LABEL_HALF_PX, Math.max(y - LABEL_HALF_PX, screenY[index] ?? 0));
      const dx = (screenX[index] ?? 0) - cx;
      const dy = (screenY[index] ?? 0) - cy;
      const r = (screenR[index] ?? 0) * 0.85;
      if (dx * dx + dy * dy < r * r) {
        return true;
      }
    }
    for (const other of visible) {
      if (other === slot || other.anchor !== slot.anchor) {
        continue;
      }
      if (other.order < slot.order && Math.abs(other.y - y) < LABEL_SPACING_PX * 0.9) {
        return true;
      }
    }
    return left < 0 || right > width;
  };

  const settle = (width: number, floor: number): void => {
    for (const slot of visible) {
      const wanted = slot.y;
      let best = Math.min(floor, Math.max(LABEL_TOP_PX, wanted));
      for (let step = 0; step <= 12; step += 1) {
        const shift = Math.ceil(step / 2) * LABEL_SPACING_PX * (step % 2 === 0 ? 1 : -1);
        const y = Math.min(floor, Math.max(LABEL_TOP_PX, wanted + shift));
        if (!overlaps(slot, y, width)) {
          best = y;
          break;
        }
      }
      slot.y = best;
    }
  };

  const writeLeaders = (p: number, viewport: Viewport, desktop: boolean): void => {
    const cam = kit.camera;
    const { width, height } = viewport;
    const retract = 1 - smoothstep(FLAT[0], FLAT[0] + 0.04, p);
    let newest = -1;
    for (const slot of slots) {
      if (p >= slot.appear) {
        newest = slot.order;
      }
    }
    measureHull(width, height);
    visible.length = 0;
    for (const slot of slots) {
      const drawn = smoothstep(slot.appear, slot.appear + LABEL_FADE, p);
      const evictAt = slots[slot.order + PHONE_LABEL_LIMIT]?.appear ?? 2;
      const evicted =
        !desktop && newest - slot.order >= PHONE_LABEL_LIMIT
          ? 1 - smoothstep(0, LABEL_FADE, p - evictAt)
          : 1;
      slot.opacity = drawn * evicted * retract;
      const members = kindMembers[slot.order] ?? [];
      if (slot.opacity <= 0.002 || members.length === 0) {
        continue;
      }
      let sum = 0;
      for (const member of members) {
        sum += screenX[member] ?? 0;
      }
      const right = sum / members.length >= hull.centre;
      let anchorMember = members[0] ?? 0;
      let reach = Number.NEGATIVE_INFINITY;
      for (const member of members) {
        const outward = right ? (screenX[member] ?? 0) : -(screenX[member] ?? 0);
        if (outward > reach) {
          reach = outward;
          anchorMember = member;
        }
      }
      worldOfMember(anchorMember, slot.anchorWorld);
      slot.anchorX = screenX[anchorMember] ?? 0;
      slot.anchorY = screenY[anchorMember] ?? 0;
      slot.anchor = right ? 'start' : 'end';
      const labelWidth = kit.labelWidth(slot.id);
      slot.x = right
        ? Math.min(width - LABEL_MARGIN_PX - labelWidth, hull.right + LABEL_GAP_PX)
        : Math.max(LABEL_MARGIN_PX + labelWidth, hull.left - LABEL_GAP_PX);
      slot.y = slot.anchorY;
      visible.push(slot);
    }
    settle(width, height * framedY(desktop ? DESKTOP_LABEL_FLOOR : PHONE_LABEL_FLOOR));
    for (const slot of slots) {
      if (slot.opacity <= 0.002 || !visible.includes(slot)) {
        leaders.hide(slot.order);
        continue;
      }
      const right = slot.anchor === 'start';
      const elbowX = right
        ? Math.max(slot.anchorX, Math.min(slot.x - ELBOW_GAP_PX * 2, hull.right + ELBOW_GAP_PX))
        : Math.min(slot.anchorX, Math.max(slot.x + ELBOW_GAP_PX * 2, hull.left - ELBOW_GAP_PX));
      const endX = right ? slot.x - ELBOW_GAP_PX : slot.x + ELBOW_GAP_PX;
      fromScreen(cam, elbowX, slot.y, width, height, slot.anchorWorld, elbowWorld);
      fromScreen(cam, endX, slot.y, width, height, slot.anchorWorld, endWorld);
      anchorWorld.copy(slot.anchorWorld);
      const line = smoothstep(slot.appear + LINE_FROM, slot.appear + LINE_TO, p) * retract;
      elbowNow.copy(anchorWorld).lerp(elbowWorld, clamp01(line * 2));
      endNow.copy(elbowNow).lerp(endWorld, clamp01(line * 2 - 1));
      leaders.draw(
        slot.order,
        anchorWorld,
        elbowNow,
        endNow,
        line > 0.001 ? 0.85 * slot.opacity : 0,
        cam,
        pixelAt(cam, anchorWorld, height),
      );
      place(slot.id, slot.x, slot.y, slot.opacity, slot.anchor);
    }
  };

  const writeCaptions = (p: number, viewport: Viewport): void => {
    const shown = smoothstep(0.63, 0.68, p) * (1 - smoothstep(0, 0.1, snapSeconds));
    if (!layoutReady || shown <= 0.002) {
      return;
    }
    for (const caption of captions) {
      point
        .set(caption.x, caption.y, 0)
        .applyQuaternion(gridToPin)
        .applyMatrix4(kit.rig.root.matrixWorld);
      toScreen(kit.camera, point, viewport.width, viewport.height, centreScreen);
      place(caption.kind, centreScreen.x, centreScreen.y + 2, shown, 'below');
    }
  };

  const writeFlash = (viewport: Viewport): void => {
    const live = snapSeconds > 0 && snapSeconds < SNAP_SECONDS && !rewinding;
    flash.group.visible = live;
    if (!live) {
      flash.hide();
      return;
    }
    const cam = kit.camera;
    let lastDelay = -1;
    starParts.forEach((part, index) => {
      const since = snapSeconds - part.snapDelay - SNAP_PART_SECONDS;
      const amount = since >= 0 && since < STAR_SECONDS ? bellOf(since / STAR_SECONDS) : 0;
      point.copy(part.home).applyMatrix4(kit.rig.root.matrixWorld);
      flash.star(index, point, amount, cam, pixelAt(cam, point, viewport.height));
      if (part.snapDelay > lastDelay) {
        lastDelay = part.snapDelay;
        pinCentre.copy(point);
      }
    });
    flash.ring(
      pinCentre,
      (snapSeconds - LOCK_SECONDS) / RING_SECONDS,
      PIN_RADIUS_MM,
      cam,
      pixelAt(cam, pinCentre, viewport.height),
    );
  };

  const writeSurface = (p: number, holding: number, ambient: boolean, time: number): void => {
    const { uniforms } = kit.rig.surface;
    uniforms.uPulseColor.value.copy(PULSE_COLOR);
    const flashAmount = rewinding ? 0 : flashOf(snapSeconds);
    uniforms.uEnvScale.value *= 1 + 0.3 * holding + 0.6 * flashAmount;
    if (flashAmount > 0) {
      const f = clamp01((snapSeconds - LOCK_SECONDS) / FLASH_SECONDS);
      uniforms.uSweepDir.value.set(1, 0, 0);
      uniforms.uSweepPos.value = lerp(-30, 30, f);
      uniforms.uSweepWidth.value = 7;
      uniforms.uSweepAmount.value = 0.55 * flashAmount;
      uniforms.uSweepColor.value.copy(FLASH_SWEEP);
      return;
    }
    const apart = progressIn(p, EXPLODE[0], EXPLODE[1]);
    if (apart > 0 && apart < 1) {
      uniforms.uSweepDir.value.set(1, 0, 0);
      uniforms.uSweepPos.value = lerp(-APART_SWEEP_MM, APART_SWEEP_MM, easeInOutCubic(apart));
      uniforms.uSweepWidth.value = APART_SWEEP_WIDTH;
      uniforms.uSweepAmount.value = APART_SWEEP_AMOUNT * bellOf(apart);
      uniforms.uSweepColor.value.copy(APART_SWEEP);
      return;
    }
    if (holding > 0.01 && p >= HOLD[0]) {
      const cycle = ambient ? (time * 0.18) % 1 : 0.5;
      sweepDirection.set(0, -1, 0).applyQuaternion(gridToPin);
      uniforms.uSweepDir.value.copy(sweepDirection);
      uniforms.uSweepPos.value = lerp(-gridHeight / 2 - 8, gridHeight / 2 + 8, cycle);
      uniforms.uSweepWidth.value = 4;
      uniforms.uSweepAmount.value = 0.35 * holding;
      uniforms.uSweepColor.value.copy(HOLD_SWEEP);
    }
  };

  const writeMonument = (p: number, viewport: Viewport): void => {
    const parts = kit.rig.parts();
    const count = parts === null || p < SWAP_AT ? 0 : parts.departed(state.explode);
    if (count !== shownCount) {
      shownCount = count;
      monument.setText(String(count));
      kit.writeCounter('explode-parts', count);
    }
    const shown = kit.exploring() ? 0 : 1;
    monument.setFade(
      shown * (count > 0 ? 1 : 0) * smoothstep(0.19, 0.23, p) * (1 - smoothstep(0.55, 0.58, p)),
    );
    if (!monument.mesh.visible) {
      return;
    }
    const spot = isDesktop(viewport) ? DESKTOP_MONUMENT : PHONE_MONUMENT;
    pinCentre.setFromMatrixPosition(kit.rig.root.matrixWorld);
    placeOnScreen(
      kit.camera,
      monument.mesh,
      pinCentre,
      spot.x,
      spot.y,
      MONUMENT_BEHIND,
      spot.height,
      MONUMENT_MM,
    );
    monument.mesh.rotateX(MONUMENT_TILT);
  };

  const scheduleCapture = (): void => {
    if (pendingCapture !== null || galaxyOf(kit).captured()) {
      return;
    }
    pendingCapture = onIdle(() => {
      pendingCapture = null;
      captureGalaxy(kit);
    });
  };

  const hideAll = (): void => {
    leaders.group.visible = false;
    leaders.hideAll();
    flash.group.visible = false;
    monument.setFade(0);
  };

  const plays: readonly TimedPlay[] = [
    {
      at: SNAP_AT,
      duration: SNAP_SECONDS,
      rewindDuration: 0.3,
      run: (t) => {
        const next = t * SNAP_SECONDS;
        rewinding = next < lastSnapSeconds;
        lastSnapSeconds = next;
        snapSeconds = next;
      },
    },
  ];

  const playLive = (): boolean => snapSeconds > 0 && snapSeconds < SNAP_SECONDS;

  return {
    id: 'explode',
    requires: ['06', '07'],
    edges: CUT_EDGES,
    plays,
    enter: () => {
      shownCount = -1;
    },
    exit: () => {
      hideAll();
      flushLabels();
    },
    dispose: () => {
      pendingLayout?.cancel();
      pendingCapture?.cancel();
      flushLabels();
      leaders.group.removeFromParent();
      leaders.dispose();
      flash.group.removeFromParent();
      flash.dispose();
      monument.mesh.removeFromParent();
      monument.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      const parts = kit.rig.parts();
      const live = frame.active || playLive();
      if (!live || parts === null || !ensureReady()) {
        hideAll();
        flushLabels();
        return;
      }
      ensureLayout(frame.viewport, p);
      const holding =
        smoothstep(HOLD[0] - 0.02, HOLD[0] + 0.02, p) * (1 - clamp01(snapSeconds / 0.1));
      fillState(p, frame.viewport);
      state.breathe = frame.ambient ? holding : 0;
      state.time = frame.time;
      state.pulse = !rewinding;
      parts.apply(state);
      const sheetFade =
        smoothstep(0.1, 0.2, p) * (1 - smoothstep(LOCK_SECONDS - 0.1, LOCK_SECONDS, snapSeconds));
      writeSheet(p, sheetFade);
      writeSurface(p, holding, frame.ambient, frame.time);
      const unwinding = rewinding && snapSeconds > 0;
      leaders.group.visible = frame.active && p > LIFT[0] && p < FLAT[0] + 0.05 && !unwinding;
      if (leaders.group.visible) {
        writeLeaders(p, frame.viewport, isDesktop(frame.viewport));
      } else {
        leaders.hideAll();
      }
      if (frame.active) {
        writeCaptions(p, frame.viewport);
      }
      writeMonument(p, frame.viewport);
      writeFlash(frame.viewport);
      if (holding > 0.5 && !playLive()) {
        scheduleCapture();
      }
      flushLabels();
    },
    pose: (frame) => {
      const p = frame.progress;
      const { viewport } = frame;
      const desktop = isDesktop(viewport);
      const ready = ensureReady();
      if (ready) {
        ensureLayout(viewport, p);
      }
      fillState(p, viewport);
      const turn = easeInOutCubic(progressIn(p, TURN[0], TURN[1]));
      const toFlat = easeInOutCubic(progressIn(p, FLAT[0], FLAT[1]));
      const e = easeOutCubic(progressIn(p, EXPLODE[0], EXPLODE[1]));
      const snapTurn = easeInOutCubic(clamp01((snapSeconds - SNAP_TURN_FROM) / SNAP_TURN_SECONDS));
      const locked = snapSeconds >= LOCK_SECONDS;
      const view = viewOf(viewport);
      const apart = 1 - toFlat;
      resetCamera(camera);
      camera.azimuth = (view.azimuth * turn - ORBIT * e) * apart * (1 - snapTurn);
      camera.elevation = view.elevation * turn * apart * (1 - snapTurn);
      const rx = lerp(lerp(HERO_ROTATION[0], 0, turn), HERO_ROTATION[0], snapTurn);
      const ry = lerp(lerp(HERO_ROTATION[1], 0, turn), HERO_ROTATION[1], snapTurn);
      const rz = lerp(lerp(HERO_ROTATION[2], turnOf(viewport), turn), HERO_ROTATION[2], snapTurn);
      setVec(pin.position, 0, 0, 0);
      setVec(pin.rotation, rx, ry, rz);
      setVec(pin.spin, 0, 0, 0);
      pin.scale = 1;
      camera.box = ready ? smoothstep(0, TURN[1], p) * (1 - snapTurn) : 0;
      if (ready) {
        rotationQuaternion.setFromEuler(rotationEuler.set(rx, ry, rz));
        const box = boundsOf(p);
        if (!box.isEmpty()) {
          box.getCenter(pinCentre);
          box.getSize(half).multiplyScalar(0.5);
          camera.boxWorld = 1;
          setVec(camera.boxCentre, pinCentre.x, pinCentre.y, pinCentre.z);
          setVec(camera.boxHalf, half.x, half.y, half.z);
        }
      }
      const wide = smoothstep(0.16, 0.26, p) * (1 - smoothstep(0.55, 0.62, p));
      camera.dolly = lerp(
        lerp(START_DOLLY, 1, turn),
        desktop ? DESKTOP_EXPLODE_DOLLY : PHONE_EXPLODE_DOLLY,
        wide,
      );
      const kick = locked && snapSeconds < LOCK_SECONDS + 0.05 && frame.ambient ? 0.4 : 0;
      setVec(camera.target, 0, -kick, 0);
      lerpRect(rect, colourFinaleRectOf(viewport), flatRectOf(viewport), turn);
      lerpRect(rect, rect, desktop ? DESKTOP_WIDE : PHONE_WIDE, wide);
      lerpRect(rect, rect, handoffRectOf(viewport), snapTurn);
      const flashAmount = rewinding ? 0 : flashOf(snapSeconds);
      const showParts = ready && p >= SWAP_AT && !locked;
      const sheetFade =
        smoothstep(0.1, 0.2, p) * (1 - smoothstep(LOCK_SECONDS - 0.1, LOCK_SECONDS, snapSeconds));
      const swing = e * apart * (1 - snapTurn);
      return {
        camera,
        pin,
        rect,
        surface: SURFACES.goldHero,
        models: showParts ? ONLY_07 : ONLY_06,
        enamel: { fill: 1, opacity: lerp(1, SHEET_OPACITY, sheetFade), lift: 0 },
        envTurn: 0.4 + 0.9 * swing + 0.15 * toFlat * (1 - snapTurn),
        envIntensity: 1,
        key: 1.2 + 0.15 * flashAmount,
        graze: APART_GRAZE * swing,
        grazeElevation: APART_GRAZE_ELEVATION,
        rim: 1.6 + 0.9 * swing + 0.8 * flashAmount,
        stageOpacity: 1,
      };
    },
  };
};
