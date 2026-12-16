import { Color, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import { cameraScratch, lerpVec, pinScratch, resetCamera, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { Vec3 } from '../../engine/vec';
import { createBathFrame, createBathProps } from '../../stage/bath-props';
import type { RackSlot, WireSegment } from '../../stage/bath-rack';
import { createBathRack } from '../../stage/bath-rack';
import { MAX_TARGETS } from '../../stage/particles';
import type { SurfaceMaterial } from '../../stage/surface-material';
import type { SurfaceLook } from '../../stage/surfaces';
import { SURFACES } from '../../stage/surfaces';
import type { RevealSpec } from './metal-reveal';
import { createRevealSpec, writeReveal } from './metal-reveal';

const ONLY_06 = modelWeights(['06']);
const HANG_DOWN: Vec3 = [0, 10 * DEG, 90 * DEG];
const COLUMN_PITCH = 24;
const ROW_PITCH = 20;
const CROWD_ROWS = 4;
const CROWD_COLUMNS = 4;
const HERO_COLUMN = 1;
const FRONT_SLOTS = 4;
const HOLDER_SLOTS: readonly Vec3[] = [
  [27, 0, 0],
  [0, -52, 0],
  [27, -52, 0],
];
const HOLDER_COLUMNS: readonly number[] = [0, 27];
const HOLDER_LEFT = -17;
const HOLDER_RIGHT = 44;
const HOLDER_BEHIND = -12;
const DROP: readonly [number, number] = [0.16, 0.21];
const HOLDER_AT = 0.44;
const LOWER_MM = 80;
const TOP_MM = 21.6;
const HEAD_HALF_MM = 10.5;
const WIRE_REACH = 260;
const CROWD_PLATE = { x: -47, y: 5, z: -30, width: 14, height: 26, yaw: 0.5 } as const;
const RULE_TICK_MM = 1.6;
const EMBER = new Color(1.3, 0.34, 0.06);
const EMBER_SOFT = new Color(1, 0.3, 0.07);
const SPRAY = new Color(0.3, 0.34, 0.4);
const COPPER_HOT = new Color(2.4, 0.85, 0.22);
const NICKEL_DIM = new Color(0.28, 0.3, 0.34);
const CROWD_CENTRE: Vec3 = [6, 0, -30];
const CROWD_HALF: Vec3 = [56, 26, 34];
const WIDE_CENTRE: Vec3 = [0, 0, -30];
const WIDE_HALF: Vec3 = [66, 34, 42];
const BIG_BATH_CENTRE: Vec3 = [-30, -26, -24];
const BIG_BATH_HALF: Vec3 = [70, 52, 32];
const HOLDER_CENTRE: Vec3 = [13.5, -26, 0];
const HOLDER_HALF: Vec3 = [30, 50, 8];
const HERO_CENTRE: Vec3 = [0, 0, 0];
const HERO_HALF: Vec3 = [11.5, 22.5, 4.5];
const SAGA_RECT_PHONE: StageRect = { x: 0, y: 0.04, width: 1, height: 0.58 };

interface SagaSlot extends RackSlot {
  home: Vec3;
  row: number;
}

const crowdSlots = (): SagaSlot[] => {
  const slots: SagaSlot[] = [];
  for (let row = 0; row < CROWD_ROWS; row += 1) {
    for (let column = 0; column < CROWD_COLUMNS; column += 1) {
      if (row === 0 && column === HERO_COLUMN) {
        continue;
      }
      const home: Vec3 = [(column - HERO_COLUMN) * COLUMN_PITCH, 0, -row * ROW_PITCH];
      slots.push({ home, row, offset: new Vector3(...home), fall: 0, shown: true });
    }
  }
  return slots;
};

const holderSlots = (): SagaSlot[] =>
  HOLDER_SLOTS.map((home) => ({
    home,
    row: 0,
    offset: new Vector3(...home),
    fall: 0,
    shown: true,
  }));

const bellOf = (p: number, start: number, peak: number, end: number): number =>
  smoothstep(start, peak, p) * (1 - smoothstep(peak, end, p));

const reveal = (
  spec: RevealSpec,
  from: SurfaceLook,
  to: SurfaceLook,
  progress: number,
  edgeBias: number,
  band: Color,
): RevealSpec => {
  spec.from = from;
  spec.to = to;
  spec.progress = progress;
  spec.edgeBias = edgeBias;
  spec.band = band;
  return spec;
};

const revealAt = (spec: RevealSpec, p: number): RevealSpec => {
  if (p < 0.16) {
    return reveal(
      spec,
      SURFACES.burnt,
      SURFACES.graphite,
      1 - progressIn(p, 0.03, 0.14),
      0.6,
      EMBER,
    );
  }
  if (p < 0.21) {
    return reveal(spec, SURFACES.burnt, SURFACES.graphite, progressIn(p, 0.175, 0.205), 0, SPRAY);
  }
  if (p < HOLDER_AT) {
    return reveal(
      spec,
      SURFACES.burnt,
      SURFACES.graphite,
      1 - progressIn(p, 0.21, 0.27),
      0.6,
      EMBER,
    );
  }
  if (p < 0.5) {
    return reveal(
      spec,
      SURFACES.copperGrown,
      SURFACES.graphite,
      1 - progressIn(p, 0.455, 0.5),
      0.6,
      COPPER_HOT,
    );
  }
  if (p < 0.565) {
    return reveal(
      spec,
      SURFACES.burntLight,
      SURFACES.copperGrown,
      1 - progressIn(p, 0.5, 0.55),
      0.6,
      EMBER_SOFT,
    );
  }
  if (p < 0.6) {
    return reveal(
      spec,
      SURFACES.burntLight,
      SURFACES.copperPaint,
      progressIn(p, 0.57, 0.6),
      0,
      COPPER_HOT,
    );
  }
  if (p < 0.74) {
    return reveal(
      spec,
      SURFACES.copperGrown,
      SURFACES.copperPaint,
      1 - progressIn(p, 0.6, 0.66),
      0.6,
      COPPER_HOT,
    );
  }
  return reveal(
    spec,
    SURFACES.blackNickel,
    SURFACES.copperGrown,
    1 - progressIn(p, 0.75, 0.8),
    0.3,
    NICKEL_DIM,
  );
};

const burningOf = (p: number): number =>
  Math.max(bellOf(p, 0.03, 0.06, 0.15), bellOf(p, 0.205, 0.22, 0.28), bellOf(p, 0.455, 0.5, 0.56));

export const createSagaScene: SceneFactory = (kit) => {
  const props = createBathProps(kit.rig.shared, kit.rig.clip);
  props.prepare(kit.rig.metal(), kit.rig.outline());
  const rack = createBathRack(kit.rig.shared, kit.rig.clip);
  props.group.visible = false;
  rack.group.visible = false;
  kit.scene.add(props.group, rack.group);
  const bath = createBathFrame(
    kit.rig.root.matrixWorld,
    new Vector3(10, -10, -25),
    new Vector3(170, 110, 80),
  );
  const crowd = crowdSlots();
  const holder = holderSlots();
  const targets = Array.from({ length: MAX_TARGETS }, () => new Vector3());
  const alive = Array.from({ length: MAX_TARGETS }, () => 1);
  const wires: WireSegment[] = Array.from({ length: 22 }, () => ({
    from: new Vector3(),
    to: new Vector3(),
  }));
  const rule: WireSegment[] = Array.from({ length: 3 }, () => ({
    from: new Vector3(),
    to: new Vector3(),
  }));
  const surfaces: readonly SurfaceMaterial[] = [kit.rig.surface, rack.material];
  const spec = createRevealSpec(SURFACES.graphite);
  spec.noise = 0.42;
  spec.frequency = 1.1;
  spec.bandWidth = 0.03;
  const hero = new Vector3();
  const camera = cameraScratch();
  const pin = pinScratch();
  const centre: [number, number, number] = [0, 0, 0];
  const half: [number, number, number] = [0, 0, 0];
  const grade = { neutral: 0, cool: 0, cold: 1, warm: 0 };
  let waterTime = 0;

  const lowerOf = (p: number): number => LOWER_MM * (1 - easeOutCubic(progressIn(p, 0, 0.07)));

  const slotsAt = (p: number): SagaSlot[] => {
    if (p >= HOLDER_AT) {
      return holder;
    }
    for (const slot of crowd) {
      const dropping = slot.row === CROWD_ROWS - 1;
      const index = slot.home[0] / COLUMN_PITCH + HERO_COLUMN;
      const start = DROP[0] + index * 0.008;
      slot.fall = dropping ? progressIn(p, start, start + 0.03) : 0;
      slot.offset.set(slot.home[0], slot.home[1], slot.home[2]);
    }
    return crowd;
  };

  const writeTargets = (slots: readonly SagaSlot[]): number => {
    targets[0]?.set(0, 0, 0);
    alive[0] = 1;
    let count = 1;
    for (const slot of slots) {
      const target = targets[count];
      if (target === undefined) {
        break;
      }
      target.copy(slot.offset);
      alive[count] = 1 - smoothstep(0, 0.25, slot.fall);
      count += 1;
    }
    return count;
  };

  const wireFrom = (
    index: number,
    x: number,
    y: number,
    z: number,
    toY: number,
    toZ: number,
  ): number => {
    const wire = wires[index];
    if (wire === undefined) {
      return index;
    }
    wire.from.set(x, y, z);
    wire.to.set(x, toY, toZ);
    return index + 1;
  };

  const barFrom = (index: number, y: number, z: number): number => {
    const wire = wires[index];
    if (wire === undefined) {
      return index;
    }
    wire.from.set(hero.x + HOLDER_LEFT, y, z);
    wire.to.set(hero.x + HOLDER_RIGHT, y, z);
    return index + 1;
  };

  const writeWires = (slots: readonly SagaSlot[], p: number): void => {
    let count = 0;
    if (p < HOLDER_AT) {
      count = wireFrom(count, hero.x, hero.y + TOP_MM, hero.z, hero.y + WIRE_REACH, hero.z);
      for (const slot of slots) {
        if (slot.fall > 0) {
          continue;
        }
        const x = hero.x + slot.offset.x;
        const z = hero.z + slot.offset.z;
        count = wireFrom(count, x, hero.y + TOP_MM, z, hero.y + WIRE_REACH, z);
      }
      rack.setWires(wires, count, 1);
      return;
    }
    const back = hero.z + HOLDER_BEHIND;
    const upper = hero.y + TOP_MM + 4;
    const lower = hero.y - 52 + TOP_MM + 4;
    count = wireFrom(count, hero.x + HOLDER_LEFT, lower, back, hero.y + WIRE_REACH, back);
    count = wireFrom(count, hero.x + HOLDER_RIGHT, lower, back, hero.y + WIRE_REACH, back);
    for (const x of HOLDER_COLUMNS) {
      count = wireFrom(count, hero.x + x, hero.y + TOP_MM, hero.z, upper, back);
      count = wireFrom(count, hero.x + x, lower - 4, hero.z, lower, back);
    }
    count = barFrom(count, upper, back);
    count = barFrom(count, lower, back);
    rack.setWires(wires, count, lerp(1, 0.2, smoothstep(0.86, 0.94, p)));
  };

  const writeRule = (p: number): void => {
    const shown = smoothstep(0.31, 0.34, p) * (1 - smoothstep(0.42, 0.44, p));
    const plateEdge = CROWD_PLATE.x + (CROWD_PLATE.width / 2) * Math.cos(CROWD_PLATE.yaw);
    const broomEdge = hero.x - HERO_COLUMN * COLUMN_PITCH - HEAD_HALF_MM;
    const y = CROWD_PLATE.y;
    const z = CROWD_PLATE.z;
    const [bar, left, right] = rule;
    if (bar === undefined || left === undefined || right === undefined) {
      return;
    }
    bar.from.set(plateEdge, y, z);
    bar.to.set(broomEdge, y, z);
    left.from.set(plateEdge, y - RULE_TICK_MM, z);
    left.to.set(plateEdge, y + RULE_TICK_MM, z);
    right.from.set(broomEdge, y - RULE_TICK_MM, z);
    right.to.set(broomEdge, y + RULE_TICK_MM, z);
    rack.setRule(rule, 3, shown);
  };

  const writePlate = (p: number): void => {
    const plate = bath.plate;
    if (p < HOLDER_AT) {
      plate.x = CROWD_PLATE.x;
      plate.y = CROWD_PLATE.y;
      plate.z = CROWD_PLATE.z;
      plate.width = CROWD_PLATE.width;
      plate.height = CROWD_PLATE.height;
      plate.yaw = CROWD_PLATE.yaw;
      plate.glow = 0.9;
      return;
    }
    const grow = easeInOutCubic(progressIn(p, 0.445, 0.52));
    const leave = easeInOutCubic(progressIn(p, 0.55, 0.62));
    plate.x = lerp(lerp(-60, -112, grow), -170, leave);
    plate.y = lerp(0, -26, grow);
    plate.z = lerp(-40, -60, grow);
    plate.width = lerp(18, 38, grow);
    plate.height = lerp(30, 66, grow);
    plate.yaw = 0.5;
    plate.glow = 1 - leave;
  };

  const frameBoxes = (p: number): void => {
    const wide = easeInOutCubic(smoothstep(0.29, 0.38, p));
    lerpVec(centre, CROWD_CENTRE, WIDE_CENTRE, wide);
    lerpVec(half, CROWD_HALF, WIDE_HALF, wide);
    if (p >= HOLDER_AT) {
      const open = easeInOutCubic(smoothstep(HOLDER_AT, 0.49, p));
      lerpVec(centre, WIDE_CENTRE, BIG_BATH_CENTRE, open);
      lerpVec(half, WIDE_HALF, BIG_BATH_HALF, open);
      const settle = easeInOutCubic(smoothstep(0.52, 0.58, p));
      lerpVec(centre, centre, HOLDER_CENTRE, settle);
      lerpVec(half, half, HOLDER_HALF, settle);
    }
    const push = easeInOutCubic(smoothstep(0.86, 0.95, p));
    lerpVec(centre, centre, HERO_CENTRE, push);
    lerpVec(half, half, HERO_HALF, push);
  };

  return {
    id: 'saga',
    requires: ['06', '06-lod'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.group.visible = false;
      rack.group.visible = false;
    },
    dispose: () => {
      props.group.removeFromParent();
      rack.group.removeFromParent();
      props.dispose();
      rack.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.group.visible = frame.active;
      rack.group.visible = frame.active;
      if (!frame.active) {
        return;
      }
      const lod = kit.assets.model('06-lod');
      if (lod !== null && !rack.ready()) {
        rack.attachLod(lod.scene);
        kit.warmUp();
      }
      if (props.prepare(kit.rig.metal(), kit.rig.outline())) {
        kit.warmUp();
      }
      revealAt(spec, p);
      for (const surface of surfaces) {
        writeReveal(surface, spec);
      }
      hero.setFromMatrixPosition(kit.rig.root.matrixWorld);
      const slots = slotsAt(p);
      rack.update(kit.rig.root.matrixWorld, slots);
      writeWires(slots, p);
      writeRule(p);
      writePlate(p);
      const murkIn = smoothstep(0.75, 0.82, p);
      const murkOut = smoothstep(0.86, 0.94, p);
      waterTime = frame.ambient ? frame.time : waterTime;
      bath.time = waterTime;
      bath.viewHeight = frame.viewport.height * kit.pixelRatio();
      bath.crowd = lerp(0.2, 1, burningOf(p)) * (1 - smoothstep(0.56, 0.6, p));
      bath.crowdSlots = FRONT_SLOTS;
      bath.speed = p < 0.56 ? 0.12 : 0.2;
      bath.murk = murkIn * (1 - murkOut);
      bath.settle = murkOut;
      bath.stream =
        smoothstep(0.02, 0.06, p) *
        (1 - 0.6 * smoothstep(0.3, 0.38, p) * (1 - smoothstep(0.44, 0.46, p)));
      bath.bubbles = 1 - 0.7 * murkIn * (1 - murkOut);
      bath.targets = targets;
      bath.alive = alive;
      bath.targetCount = writeTargets(slots);
      props.update(bath, kit.camera, isDesktop(frame.viewport));
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      const sway = frame.ambient ? Math.sin(frame.time * 0.5) * 2 * DEG : 0;
      frameBoxes(p);
      resetCamera(camera);
      camera.box = 1;
      camera.boxWorld = 1;
      setVec(camera.boxCentre, centre[0], centre[1], centre[2]);
      setVec(camera.boxHalf, half[0], half[1], half[2]);
      const holderView = smoothstep(0.52, 0.58, p);
      const push = smoothstep(0.86, 0.95, p);
      camera.azimuth = lerp(lerp(22 * DEG, 16 * DEG, holderView), 8 * DEG, push);
      const crowdElevation = desktop ? 12 * DEG : 26 * DEG;
      camera.elevation = lerp(
        lerp(crowdElevation, crowdElevation + 6 * DEG, smoothstep(0.29, 0.38, p)),
        lerp(6 * DEG, 2 * DEG, push),
        smoothstep(0.43, 0.5, p),
      );
      setVec(pin.position, 0, p < HOLDER_AT ? lowerOf(p) : 0, 0);
      setVec(pin.rotation, HANG_DOWN[0], HANG_DOWN[1] + sway, HANG_DOWN[2]);
      setVec(pin.spin, 0, 0, 0);
      pin.scale = 1;
      const clearing = smoothstep(0.88, 1, p);
      grade.cold = 1 - 0.45 * clearing;
      grade.cool = 0.45 * clearing;
      const dark = smoothstep(0.38, 0.43, p) * (1 - smoothstep(0.445, 0.46, p));
      const swap = bellOf(p, 0.428, HOLDER_AT, 0.452);
      const murk = smoothstep(0.75, 0.82, p) * (1 - smoothstep(0.86, 0.94, p));
      const black = smoothstep(0.74, 0.8, p);
      return {
        camera,
        pin,
        rect: desktop ? stageRectOf('split', frame.viewport) : SAGA_RECT_PHONE,
        surface: SURFACES.graphite,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: ONLY_06,
        envIntensity: lerp(0.7, 1.1, black),
        envTurn: lerp(-0.3, 0.6, p),
        key: lerp(1.1, 1.3, black),
        rim: lerp(1.25, 1.6, black),
        grade,
        stageLight: lerp(0.8, 0.5, smoothstep(0.28, 0.36, p) * (1 - smoothstep(0.44, 0.5, p))),
        stageOpacity:
          smoothstep(0, 0.03, p) *
          lerp(1, 0.3, dark) *
          (1 - 0.97 * swap) *
          (1 - smoothstep(0.97, 1, p)),
        shimmer: lerp(1, 0.4, murk),
        murk,
      };
    },
  };
};
