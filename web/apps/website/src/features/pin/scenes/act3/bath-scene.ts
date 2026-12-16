import { Color, Vector3 } from 'three';
import { DEG, easeInOutCubic, lerp, progressIn, smoothstep } from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import {
  cameraScratch,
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
import { createBathFrame, createBathProps } from '../../stage/bath-props';
import { SURFACES } from '../../stage/surfaces';
import { createRevealSpec, writeReveal } from './metal-reveal';

const ONLY_06 = modelWeights(['06']);
const HANG_DOWN: Vec3 = [0, 12 * DEG, 90 * DEG];
const BATH_YAW = 30 * DEG;
const BATH_AZIMUTH = 44 * DEG;
const COAT: readonly [number, number] = [0.3, 0.47];
const GROWTH: readonly [number, number] = [0.5, 0.88];
const SPRAY_BAND = new Color(0.32, 0.36, 0.42);
const COPPER_BAND = new Color(2.4, 0.85, 0.22);
const COPPER_RIM = new Color(1, 0.5, 0.26);
const BATH_CENTRE: Vec3 = [-30, 0, -4];
const BATH_HALF: Vec3 = [46, 28, 10];
const PIN_CENTRE: Vec3 = [0, 0, 0];
const PIN_HALF: Vec3 = [15, 24, 6];
const GROW_CENTRE: Vec3 = [-7, 0, -2];
const GROW_HALF: Vec3 = [22, 25, 7];
const CLOCK_RECT_PHONE: StageRect = { x: 0, y: 0.02, width: 1, height: 0.58 };
const GROWTH_TINT: readonly [number, number, number] = [1, 0.97, 0.95];
const PLATE_X = -75;

export const createBathScene: SceneFactory = (kit) => {
  const props = createBathProps(kit.rig.shared, kit.rig.clip);
  props.prepare(kit.rig.metal(), kit.rig.outline());
  props.group.visible = false;
  kit.scene.add(props.group);
  const bath = createBathFrame(
    kit.rig.root.matrixWorld,
    new Vector3(-34, 0, -6),
    new Vector3(130, 90, 40),
  );
  const camera = cameraScratch();
  const pin = pinScratch();
  const rect = rectScratch();
  const centre: [number, number, number] = [0, 0, 0];
  const half: [number, number, number] = [0, 0, 0];
  const spec = createRevealSpec(SURFACES.printedGrey);
  let waterTime = 0;

  const frameBoxes = (p: number): void => {
    const toPin = easeInOutCubic(smoothstep(0.27, 0.34, p));
    const toGrow = easeInOutCubic(smoothstep(0.47, 0.53, p));
    const toEnd = easeInOutCubic(smoothstep(0.88, 0.95, p));
    lerpVec(centre, BATH_CENTRE, PIN_CENTRE, toPin);
    lerpVec(half, BATH_HALF, PIN_HALF, toPin);
    lerpVec(centre, centre, GROW_CENTRE, toGrow);
    lerpVec(half, half, GROW_HALF, toGrow);
    lerpVec(centre, centre, PIN_CENTRE, toEnd);
    lerpVec(half, half, PIN_HALF, toEnd);
  };

  const writeSurface = (p: number): void => {
    const surface = kit.rig.surface;
    if (p < GROWTH[0]) {
      spec.from = SURFACES.printedGrey;
      spec.to = SURFACES.graphite;
      spec.progress = progressIn(p, COAT[0], COAT[1]);
      spec.edgeBias = 0;
      spec.noise = 0.3;
      spec.frequency = 1.4;
      spec.band = SPRAY_BAND;
      spec.bandWidth = 0.04;
      writeReveal(surface, spec);
      return;
    }
    spec.from = SURFACES.copperGrown;
    spec.to = SURFACES.graphite;
    spec.progress = 1 - progressIn(p, GROWTH[0], GROWTH[1]);
    spec.edgeBias = 0.6;
    spec.noise = 0.4;
    spec.frequency = 0.9;
    spec.band = COPPER_BAND;
    spec.bandWidth = 0.03;
    writeReveal(surface, spec);
    surface.uniforms.uRimAmount.value = 0.35 * smoothstep(0.86, 0.95, p);
    surface.uniforms.uRimColor.value.copy(COPPER_RIM);
    const tint = kit.rig.shared.uEnvTint.value;
    const warm = smoothstep(0.5, 0.7, p);
    tint.set(
      lerp(tint.x, GROWTH_TINT[0], warm),
      lerp(tint.y, GROWTH_TINT[1], warm),
      lerp(tint.z, GROWTH_TINT[2], warm),
    );
  };

  return {
    id: 'bath',
    requires: ['06'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.group.visible = false;
    },
    dispose: () => {
      props.group.removeFromParent();
      props.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.group.visible = frame.active;
      if (!frame.active) {
        return;
      }
      if (props.prepare(kit.rig.metal(), kit.rig.outline())) {
        kit.warmUp();
      }
      writeSurface(p);
      const coating = smoothstep(0.27, 0.32, p) * (1 - smoothstep(0.47, 0.52, p));
      waterTime = frame.ambient ? frame.time : waterTime;
      bath.time = waterTime;
      bath.viewHeight = frame.viewport.height * kit.pixelRatio();
      bath.plate.x = PLATE_X;
      bath.plate.y = 0;
      bath.plate.z = -8;
      bath.plate.width = 30;
      bath.plate.height = 46;
      bath.plate.yaw = 0.62;
      bath.plate.glow = (1 - 0.6 * coating) * (1 - 0.6 * smoothstep(0.47, 0.53, p));
      bath.stream = lerp(1, 0.08, coating) * smoothstep(0, 0.05, p);
      bath.speed = lerp(0.1, 0.16, smoothstep(0.5, 0.6, p));
      bath.bubbles = lerp(1, 0.35, coating);
      props.update(bath, kit.camera, isDesktop(frame.viewport));
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      const sway = frame.ambient ? Math.sin(frame.time * 0.6) * 3 * DEG : 0;
      const clock = smoothstep(0.46, 0.52, p) * (1 - smoothstep(0.88, 0.93, p));
      frameBoxes(p);
      resetCamera(camera);
      camera.box = 1;
      camera.boxWorld = 1;
      setVec(camera.boxCentre, centre[0], centre[1], centre[2]);
      setVec(camera.boxHalf, half[0], half[1], half[2]);
      const toPin = smoothstep(0.27, 0.34, p);
      camera.azimuth = lerp(BATH_AZIMUTH, 6 * DEG, toPin);
      camera.elevation = 4 * DEG;
      setVec(pin.position, 0, 0, 0);
      setVec(pin.rotation, HANG_DOWN[0], lerp(BATH_YAW, HANG_DOWN[1], toPin) + sway, HANG_DOWN[2]);
      setVec(pin.spin, 0, 0, 0);
      pin.scale = 1;
      const base = stageRectOf('split', frame.viewport);
      lerpRect(rect, base, desktop ? base : CLOCK_RECT_PHONE, clock);
      const coating = smoothstep(0.27, 0.32, p) * (1 - smoothstep(0.47, 0.52, p));
      return {
        camera,
        pin,
        rect,
        surface: SURFACES.printedGrey,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: ONLY_06,
        envIntensity: lerp(lerp(0.62, 0.85, coating), 0.95, smoothstep(0.5, 0.7, p)),
        envTurn: lerp(-0.4, 0.5, p),
        key: lerp(0.9, 1.4, coating),
        rim: 1.3,
        stageLight: 0.8,
        stageOpacity: smoothstep(0, 0.03, p) * (1 - smoothstep(0.97, 1, p)),
        shimmer: lerp(1, 0.35, coating),
      };
    },
  };
};
