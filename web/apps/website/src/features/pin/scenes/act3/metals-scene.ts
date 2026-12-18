import { Color, Group, PlaneGeometry, Mesh as ThreeMesh, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import { HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import type { CameraScratch } from '../../engine/pose-scratch';
import { cameraScratch, pinScratch, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { TimedPlay } from '../../engine/timed-play';
import type { Vec3 } from '../../engine/vec';
import { FLARE_AT } from '../../pin-play-marks';
import { createCutFace } from '../../stage/cut-face';
import type { CutProfile, CutTable } from '../../stage/cut-section';
import { CUT_BINS, measureCutTable, profileAt } from '../../stage/cut-section';
import type { GlowMaterial } from '../../stage/glow-material';
import { createGlowMaterial } from '../../stage/glow-material';
import type { ParticleSystem } from '../../stage/particles';
import { createFreeParticles, createGlintParticles } from '../../stage/particles';
import { surfaceSamplesOf } from '../../stage/surface-samples';
import type { SurfaceLook } from '../../stage/surfaces';
import { SURFACES } from '../../stage/surfaces';
import { OPEN_MASK } from '../../stage/uber-chunk';
import { createWordMark, WORD_ASPECT } from '../../stage/word-mark';
import {
  COPPER_CRYSTAL,
  COPPER_TINT,
  HANG_DOWN,
  METALS_ENV_START,
  METALS_TURN_PER_METAL,
  metalsRectOf,
  swayOf,
  writeKeyedCamera,
  writeMetalsCamera,
} from './bath-handoff';
import {
  createRevealSpec,
  createSweepSpec,
  sweepPositionOf,
  writeReveal,
  writeSweep,
} from './metal-reveal';
import {
  createMetalsLine,
  GOLD_WINDOW,
  LINE_CAMERA_KEYS,
  lineHangOf,
  lineHeightOf,
  NICKEL_WINDOW,
} from './metals-line';

const ONLY_06 = modelWeights(['06']);
const FLARE_SECONDS = 3.2;
const STREAK_LIT = 0.3;
const FLARE_TURN = 2 * Math.PI;
const TIP_X = -21;
const CUT_X = -8;
const CUT_STEP = 0.5;
const CUT_WINDOW: readonly [number, number] = [0.82, 0.88];
const CUT_ROTATION: Vec3 = [-46 * DEG, 21 * DEG, 58 * DEG];
const CUT_BOX_CENTRE: Vec3 = [1.5, 0, 0];
const CUT_BOX_HALF: Vec3 = [10.5, 8, 2.3];
const GLINT_COUNT = 60;
const DUST_COUNT = 300;
const GOLD_F0 = new Color(1, 0.766, 0.336);
const SWEEP_COPPER = new Color(1.12, 0.62, 0.36);
const SWEEP_NICKEL = new Color(0.95, 0.97, 1.02);
const SWEEP_GOLD = GOLD_F0.clone().multiplyScalar(0.8);
const COPPER_BAND = new Color(1.6, 0.6, 0.28);
const NICKEL_BAND = new Color(0.32, 0.34, 0.37);
const GOLD_BAND = new Color(1.5, 1.05, 0.42);
const FLARE_RIM = GOLD_F0.clone();
const SILVER_RIM = new Color(0.92, 0.97, 1.08);
const SILVER_HOLD: readonly [number, number, number, number] = [0.28, 0.3, 0.335, 0.355];
const SILVER_RIM_AMOUNT = 0.32;
const STREAK_WARM = new Color(1.9, 1.45, 0.85);
const STREAK_COOL = new Color(0.55, 0.75, 1.25);
const GLINT_WARM = new Color(1.6, 1.3, 0.85);
const DUST_GOLD = new Color(1, 0.74, 0.34).multiplyScalar(1.1);
const CAP_GOLD = new Color(0.42, 0.26, 0.07);
const WORD_LIGHT = new Color(1.9, 1.7, 1.45);
const WORD_HEIGHT_MM = 14;
const WORD_TRAVEL_MM = 12;
const WORD_DISTANCE_MM = 40;
const HEAD_CENTRE: Vec3 = [13, 1, 2.3];
const WORD_LIFT_MM = 5;
const NEUTRAL_TINT: Vec3 = [0.84, 0.94, 1.12];
const WARM_TINT: Vec3 = [1, 0.95, 0.86];

interface MetalStep {
  from: SurfaceLook;
  to: SurfaceLook;
  window: readonly [number, number];
  band: Color;
  sweep: Color;
}

const STEPS: readonly MetalStep[] = [
  {
    from: COPPER_CRYSTAL,
    to: SURFACES.shinyCopper,
    window: [0.02, 0.1],
    band: COPPER_BAND,
    sweep: SWEEP_COPPER,
  },
  {
    from: SURFACES.shinyCopper,
    to: SURFACES.nickel,
    window: NICKEL_WINDOW,
    band: NICKEL_BAND,
    sweep: SWEEP_NICKEL,
  },
  {
    from: SURFACES.nickel,
    to: SURFACES.goldHero,
    window: GOLD_WINDOW,
    band: GOLD_BAND,
    sweep: SWEEP_GOLD,
  },
];

const GOLD_STEP = 2;
const SWEEP_AMOUNT = 1;
const FLASH_RIM_AMOUNT = 0.3;
const DOUBLE_SWEEP: readonly [number, number] = [0.59, 0.63];
const HERO_HOLD: readonly [number, number, number, number] = [0.6, 0.66, 0.77, 0.81];
const HERO_TURN = 24 * DEG;
const STREAK_SHINE = new Color(1.9, 1.6, 1.1);
const BLOOM_GOLD = new Color(0.3, 0.15, 0.03);

const heroHoldOf = (p: number): number =>
  smoothstep(HERO_HOLD[0], HERO_HOLD[1], p) * (1 - smoothstep(HERO_HOLD[2], HERO_HOLD[3], p));

const bellOf = (t: number): number => Math.sin(Math.PI * Math.min(1, Math.max(0, t)));

const stepIndexOf = (p: number): number => {
  for (let index = 0; index < STEPS.length - 1; index += 1) {
    const step = STEPS[index];
    const next = STEPS[index + 1];
    if (step !== undefined && next !== undefined && p < (step.window[1] + next.window[0]) / 2) {
      return index;
    }
  }
  return STEPS.length - 1;
};

const stepFlashOf = (p: number): number =>
  STEPS.reduce(
    (peak, step) => Math.max(peak, bellOf(progressIn(p, step.window[0], step.window[1]))),
    0,
  );

const turnOf = (p: number): number => {
  let turn = 0;
  for (const step of STEPS) {
    turn += METALS_TURN_PER_METAL * easeInOutCubic(progressIn(p, step.window[0], step.window[1]));
  }
  return turn;
};

export const createMetalsScene: SceneFactory = (kit) => {
  const word = createWordMark('Gold.');
  const props = new Group();
  props.name = 'metals-props';
  props.visible = false;
  kit.scene.add(props);
  const cutFace = createCutFace(kit.rig.shared, kit.rig.clip);
  kit.rig.root.add(cutFace.group);
  const profile: CutProfile = { centreY: 0, centreZ: 0, radii: new Float32Array(CUT_BINS) };
  let table: CutTable | null = null;
  const streakGeometry = new PlaneGeometry(1, 1);
  const streak: GlowMaterial = createGlowMaterial('streak', STREAK_WARM.clone());
  const echo: GlowMaterial = createGlowMaterial('streak', STREAK_COOL.clone());
  streak.material.depthTest = false;
  echo.material.depthTest = false;
  const streakMesh = new ThreeMesh(streakGeometry, streak.material);
  const echoMesh = new ThreeMesh(streakGeometry, echo.material);
  streakMesh.renderOrder = 8;
  echoMesh.renderOrder = 8;
  props.add(streakMesh, echoMesh);
  const bloomGlow: GlowMaterial = createGlowMaterial('radial', BLOOM_GOLD.clone());
  const bloomMesh = new ThreeMesh(streakGeometry, bloomGlow.material);
  bloomMesh.renderOrder = 0;
  props.add(bloomMesh);
  const dust: ParticleSystem = createFreeParticles('dust', DUST_COUNT, 113);
  dust.uniforms.uColor.value.copy(DUST_GOLD);
  dust.uniforms.uSize.value = 0.55;
  props.add(dust.points);
  let glints: ParticleSystem | null = null;
  let flare = 0;
  let viewHeight = 1;
  let dustTime = 0;
  const line = createMetalsLine(kit);
  kit.scene.add(line.group);
  const boxed: CameraScratch = cameraScratch();
  const reveal = createRevealSpec(COPPER_CRYSTAL);
  reveal.noise = 0.06;
  reveal.frequency = 0.8;
  reveal.bandWidth = 0.035;
  reveal.soft = 0.06;
  const sweep = createSweepSpec();
  const camera = cameraScratch();
  const pin = pinScratch();
  const grade = { neutral: 0, cool: 0, cold: 1, warm: 0 };
  const screen = new Vector3();
  const toward = new Vector3();
  const centre = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const light = new Vector3();
  const viewCentre = new Vector3();
  const faceNormal = new Vector3();
  const eye = new Vector3();
  const ray = new Vector3();

  const ensureProps = (): void => {
    const metal = kit.rig.metal();
    if (metal === null) {
      return;
    }
    if (table === null) {
      table = measureCutTable(metal, TIP_X, CUT_X, CUT_STEP);
    }
    if (glints === null) {
      const system = createGlintParticles(surfaceSamplesOf(metal, GLINT_COUNT), 7);
      system.uniforms.uColor.value.copy(GLINT_WARM);
      system.uniforms.uSize.value = 1.2;
      system.uniforms.uSweepWidth.value = 8;
      props.add(system.points);
      glints = system;
      kit.warmUp();
    }
  };

  ensureProps();

  const clearWord = (): void => {
    kit.rig.surface.uniforms.uWordMap.value = OPEN_MASK;
  };

  const placeOnScreen = (
    mesh: ThreeMesh,
    x: number,
    y: number,
    behind: number,
    height: number,
    width: number,
  ): void => {
    const cam = kit.camera;
    screen.set(x * 2 - 1, 1 - y * 2, 0.5).unproject(cam);
    toward.copy(screen).sub(cam.position).normalize();
    const depth = cam.position.distanceTo(centre) + behind;
    mesh.position.copy(cam.position).addScaledVector(toward, depth);
    mesh.quaternion.copy(cam.quaternion);
    const visible = 2 * depth * Math.tan((cam.fov * DEG) / 2);
    mesh.scale.set(visible * width, visible * height, 1);
  };

  const writeTint = (p: number): void => {
    const neutral = smoothstep(0.16, 0.22, p);
    const warm = smoothstep(0.42, 0.56, p);
    const tint = kit.rig.shared.uEnvTint.value;
    for (let axis = 0; axis < 3; axis += 1) {
      const base = lerp(COPPER_TINT[axis] ?? 1, NEUTRAL_TINT[axis] ?? 1, neutral);
      tint.setComponent(axis, lerp(base, WARM_TINT[axis] ?? 1, warm));
    }
  };

  const writeSurface = (p: number): void => {
    const surface = kit.rig.surface;
    const index = stepIndexOf(p);
    const step = STEPS[index];
    if (step === undefined) {
      return;
    }
    const q = progressIn(p, step.window[0], step.window[1]);
    reveal.from = step.from;
    reveal.to = step.to;
    reveal.progress = q;
    reveal.band = step.band;
    writeReveal(surface, reveal);
    const doubleSweep = progressIn(p, DOUBLE_SWEEP[0], DOUBLE_SWEEP[1]);
    const second = index === GOLD_STEP && doubleSweep > 0;
    const sweepQ = second ? doubleSweep : q;
    sweep.position = sweepPositionOf(lerp(-0.1, 1.1, sweepQ));
    sweep.width = second ? 5 : 4;
    sweep.amount = SWEEP_AMOUNT * bellOf(sweepQ);
    sweep.color = step.sweep;
    const shineQ = progressIn(flare, 0.06, 0.72);
    if (shineQ > 0 && shineQ < 1) {
      sweep.position = sweepPositionOf(lerp(-0.15, 1.15, easeInOutSine(shineQ)));
      sweep.width = 1.8;
      sweep.amount = 2.4 * bellOf(shineQ);
      sweep.color = STREAK_SHINE;
    }
    writeSweep(surface, sweep);
    if (index === GOLD_STEP) {
      surface.uniforms.uRevealAxis.value.set(-1, 0, 0);
    }
  };

  const writeWord = (): void => {
    const surface = kit.rig.surface.uniforms;
    const wordQ = progressIn(flare, 0.12, 0.88);
    if (!word.ready() || wordQ <= 0 || wordQ >= 1) {
      return;
    }
    const cam = kit.camera;
    viewCentre
      .set(HEAD_CENTRE[0], HEAD_CENTRE[1], HEAD_CENTRE[2])
      .applyMatrix4(kit.rig.root.matrixWorld)
      .applyMatrix4(cam.matrixWorldInverse);
    faceNormal
      .set(0, 0, 1)
      .transformDirection(kit.rig.root.matrixWorld)
      .transformDirection(cam.matrixWorldInverse);
    eye.copy(viewCentre).negate().normalize();
    ray
      .copy(faceNormal)
      .multiplyScalar(2 * faceNormal.dot(eye))
      .sub(eye);
    const reach = WORD_DISTANCE_MM / Math.max(ray.z, 0.05);
    const glide = 2 * wordQ - 1;
    surface.uWordMap.value = word.texture;
    surface.uWordAmount.value = bellOf(wordQ);
    surface.uWordColor.value.copy(WORD_LIGHT);
    surface.uWordPlane.value = viewCentre.z + WORD_DISTANCE_MM;
    surface.uWordSize.value.set(WORD_HEIGHT_MM * WORD_ASPECT, WORD_HEIGHT_MM);
    surface.uWordCentre.value.set(
      viewCentre.x + ray.x * reach + WORD_TRAVEL_MM * glide,
      viewCentre.y + ray.y * reach + WORD_LIFT_MM,
    );
  };

  const writeStreak = (): void => {
    const streakQ = progressIn(flare, 0.1, 0.75);
    const on = streakQ > 0 && streakQ < 1;
    streakMesh.visible = on;
    echoMesh.visible = on;
    kit.reportStreak(streakQ >= STREAK_LIT);
    if (!on) {
      return;
    }
    screen
      .set(HEAD_CENTRE[0], HEAD_CENTRE[1], HEAD_CENTRE[2])
      .applyMatrix4(kit.rig.root.matrixWorld)
      .project(kit.camera);
    const x = 0.5 + screen.x * 0.5 + lerp(-0.06, 0.06, streakQ);
    const y = 0.5 - screen.y * 0.5;
    const width = lerp(0.25, 0.62, easeInOutCubic(Math.min(1, streakQ * 1.6)));
    const aspect = kit.camera.aspect;
    placeOnScreen(streakMesh, x, y, -14, 0.05, width * aspect * 2);
    placeOnScreen(echoMesh, x + 0.02, y + 0.012, -14, 0.03, width * aspect * 1.5);
    streak.uniforms.uOpacity.value = 0.85 * bellOf(streakQ);
    echo.uniforms.uOpacity.value = 0.3 * bellOf(streakQ);
  };

  const writeGlints = (p: number, time: number): void => {
    if (glints === null) {
      return;
    }
    const cam = kit.camera;
    const { uniforms } = glints;
    const flareSweep = progressIn(flare, 0.12, 0.8);
    const goldSweep = progressIn(p, STEPS[GOLD_STEP]?.window[0] ?? 0.46, FLARE_AT);
    const sweeping = flareSweep > 0 && flareSweep < 1;
    uniforms.uSweepPos.value = sweepPositionOf(lerp(-0.1, 1.1, sweeping ? flareSweep : goldSweep));
    const hold = heroHoldOf(p) * (1 - bellOf(flareSweep));
    if (!sweeping && hold > 0) {
      uniforms.uSweepPos.value = sweepPositionOf(0.62 + 0.34 * Math.sin(time * 0.55));
    }
    const amount = Math.max(bellOf(flareSweep) * 1.3, 0.5 * bellOf(goldSweep), 0.6 * hold);
    uniforms.uOpacity.value = amount;
    uniforms.uTime.value = 0;
    uniforms.uViewHeight.value = viewHeight;
    uniforms.uPinMatrix.value.copy(kit.rig.root.matrixWorld);
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    up.setFromMatrixColumn(cam.matrixWorld, 1);
    toward.copy(cam.position).sub(centre).normalize();
    light.copy(toward).multiplyScalar(0.8).addScaledVector(up, 0.5).addScaledVector(right, -0.3);
    uniforms.uLight.value.copy(light.normalize());
    glints.points.visible = amount > 0.002 && p < CUT_WINDOW[0];
  };

  const writeBloom = (p: number): void => {
    const level = heroHoldOf(p) * (0.55 + 0.45 * bellOf(progressIn(flare, 0, 0.8)));
    bloomMesh.visible = level > 0.002;
    if (!bloomMesh.visible) {
      return;
    }
    screen
      .set(HEAD_CENTRE[0], HEAD_CENTRE[1], HEAD_CENTRE[2])
      .applyMatrix4(kit.rig.root.matrixWorld)
      .project(kit.camera);
    placeOnScreen(bloomMesh, 0.5 + screen.x * 0.5, 0.5 - screen.y * 0.5, 110, 0.7, 0.7);
    bloomGlow.uniforms.uOpacity.value = level;
  };

  const writeCut = (cutX: number): void => {
    const surface = kit.rig.surface.uniforms;
    surface.uCutOn.value = 1;
    surface.uCutAxis.value.set(1, 0, 0);
    surface.uCutPos.value = cutX;
    surface.uCutKeep.value = 1;
    surface.uCapOn.value = 1;
    surface.uCapColor.value.copy(CAP_GOLD);
    const shown = table !== null && cutX > TIP_X + 0.3 && profileAt(table, cutX, profile);
    cutFace.group.visible = shown;
    if (shown) {
      cutFace.place(cutX, profile);
    }
  };

  const plays: readonly TimedPlay[] = [
    {
      at: FLARE_AT,
      duration: FLARE_SECONDS,
      rewindDuration: 0.3,
      run: (t) => {
        flare = t;
      },
    },
  ];

  return {
    id: 'metals',
    requires: ['06'],
    edges: CUT_EDGES,
    plays,
    enter: () => {},
    exit: () => {
      props.visible = false;
      line.hide();
      cutFace.group.visible = false;
      clearWord();
    },
    dispose: () => {
      clearWord();
      line.dispose();
      props.removeFromParent();
      cutFace.group.removeFromParent();
      cutFace.dispose();
      streakGeometry.dispose();
      streak.material.dispose();
      echo.material.dispose();
      bloomGlow.material.dispose();
      dust.dispose();
      glints?.dispose();
      word.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      if (!frame.active) {
        cutFace.group.visible = false;
        line.hide();
        return;
      }
      ensureProps();
      viewHeight = frame.viewport.height * kit.pixelRatio();
      line.update(p, frame.ambient ? frame.time : dustTime, viewHeight, isDesktop(frame.viewport));
      centre.setFromMatrixPosition(kit.rig.root.matrixWorld);
      writeTint(p);
      writeSurface(p);
      const bell = bellOf(progressIn(flare, 0, 0.7));
      const rim = kit.rig.surface.uniforms;
      const silver =
        smoothstep(SILVER_HOLD[0], SILVER_HOLD[1], p) *
        (1 - smoothstep(SILVER_HOLD[2], SILVER_HOLD[3], p));
      const flash = stepFlashOf(p) * (1 - 0.75 * lineHangOf(p));
      const flashColor = STEPS[stepIndexOf(p)]?.sweep ?? FLARE_RIM;
      rim.uRimAmount.value = Math.max(
        rim.uRimAmount.value,
        0.35 * bell,
        SILVER_RIM_AMOUNT * silver,
        FLASH_RIM_AMOUNT * flash,
      );
      rim.uRimColor.value.copy(flash > bell ? flashColor : FLARE_RIM).lerp(SILVER_RIM, silver);
      writeWord();
      writeStreak();
      writeGlints(p, dustTime);
      writeBloom(p);
      const bloom = 0.4 * smoothstep(0.52, 0.6, p);
      const dustLevel = Math.max(
        bloom,
        smoothstep(0.1, 0.45, flare) * lerp(1, 0.45, smoothstep(0.6, 1, flare)),
      );
      dustTime = frame.ambient ? frame.time : dustTime;
      dust.uniforms.uOpacity.value = dustLevel * (1 - smoothstep(0.78, 0.82, p));
      dust.uniforms.uTime.value = dustTime;
      dust.uniforms.uViewHeight.value = viewHeight;
      dust.uniforms.uCentre.value.copy(centre);
      dust.uniforms.uSpread.value.set(90, 60, 50);
      dust.points.visible = dust.uniforms.uOpacity.value > 0.002;
      cutFace.group.visible = false;
      if (p > CUT_WINDOW[0]) {
        writeCut(lerp(TIP_X, CUT_X, easeInOutCubic(progressIn(p, CUT_WINDOW[0], CUT_WINDOW[1]))));
      }
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      const flareTurn = frame.ambient ? FLARE_TURN * easeInOutCubic(flare) : 0;
      const flareBell = bellOf(progressIn(flare, 0, 0.75));
      const toCut = easeInOutCubic(smoothstep(0.79, 0.87, p));
      const turn =
        HERO_TURN * easeInOutSine(progressIn(p, HERO_HOLD[0], HERO_HOLD[3])) * (1 - toCut);
      const hang = lineHangOf(p);
      const cut = smoothstep(0.8, 0.88, p);
      const hanging = hang > 0;
      writeMetalsCamera(camera, p, desktop);
      writeKeyedCamera(boxed, LINE_CAMERA_KEYS, p);
      const boxSource = hanging ? boxed : null;
      camera.boxWorld = hanging ? 1 : 0;
      camera.box = hanging ? hang : cut;
      setVec(
        camera.boxCentre,
        boxSource?.boxCentre[0] ?? CUT_BOX_CENTRE[0],
        boxSource?.boxCentre[1] ?? CUT_BOX_CENTRE[1],
        boxSource?.boxCentre[2] ?? CUT_BOX_CENTRE[2],
      );
      setVec(
        camera.boxHalf,
        boxSource?.boxHalf[0] ?? CUT_BOX_HALF[0],
        boxSource?.boxHalf[1] ?? CUT_BOX_HALF[1],
        boxSource?.boxHalf[2] ?? CUT_BOX_HALF[2],
      );
      camera.dolly = lerp(
        lerp(camera.dolly * (1 - 0.05 * flareBell), 1, hang),
        desktop ? 0.95 : 0.86,
        cut,
      );
      camera.azimuth = lerp(lerp(camera.azimuth, boxed.azimuth, hang), 0, cut);
      camera.elevation = lerp(lerp(camera.elevation, boxed.elevation, hang), 0, cut);
      const sway = swayOf(frame.ambient, frame.time) * hang;
      setVec(pin.position, 0, lineHeightOf(p), 0);
      setVec(
        pin.rotation,
        lerp(lerp(HERO_ROTATION[0], HANG_DOWN[0], hang), CUT_ROTATION[0], toCut),
        lerp(lerp(HERO_ROTATION[1], HANG_DOWN[1] + sway, hang), CUT_ROTATION[1], toCut),
        lerp(lerp(HERO_ROTATION[2], HANG_DOWN[2], hang), CUT_ROTATION[2], toCut),
      );
      setVec(pin.spin, 0, turn, 0);
      pin.scale = 1;
      const gold = smoothstep(0.42, 0.56, p);
      const warm = Math.max(easeInOutCubic(flare), 0.3 * gold);
      grade.cold = 1 - warm;
      grade.warm = warm;
      const nickel = smoothstep(0.2, 0.26, p) * (1 - smoothstep(0.38, 0.44, p));
      const flash = stepFlashOf(p) * (1 - 0.75 * lineHangOf(p));
      return {
        camera,
        pin,
        rect: metalsRectOf(frame.viewport),
        surface: SURFACES.goldHero,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: ONLY_06,
        envIntensity: (1 + 0.1 * nickel + 0.14 * flash + 0.06 * flareBell) * (1 - 0.22 * hang),
        envTurn: METALS_ENV_START + turnOf(p) + flareTurn,
        key: (lerp(1.2, 1.35, gold) + 0.2 * flash) * (1 - 0.15 * hang),
        rim: 1.6 + 0.6 * flash + 1.4 * flareBell,
        grade,
        stageLight: lerp(0.7, 0.95, warm) + 0.15 * flash,
        stageOpacity: 1 - smoothstep(0.975, 1, p),
      };
    },
  };
};
