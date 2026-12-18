import { Color, Group, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import { isDesktop, modelWeights } from '../../engine/pose';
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
import { createLineArt } from '../../stage/line-art';
import { createPicturePlane, PICTURE_HEIGHT, PICTURE_WIDTH } from '../../stage/picture-plane';
import { createSurfaceMaterial } from '../../stage/surface-material';
import { SURFACES } from '../../stage/surfaces';
import type { Workbench } from '../../stage/workbench';
import { createWorkbench } from '../../stage/workbench';

const NOTHING = modelWeights([]);
const DARK_UNTIL = 0.12;
const LIT_AT = 0.17;
const VISION_PUSH: readonly [number, number] = [0.12, 0.46];
const VISION_DOLLY = 1.14;
const COMPLETE_SWEEP: readonly [number, number] = [0.88, 0.99];
const SWEEP_WIDTH_MM = 6;
const SWEEP_AMOUNT = 0.55;
const SWEEP_COLOR = new Color(1, 0.86, 0.62);
const PICTURE_TILT = -8 * DEG;
const PARALLAX = 3 * DEG;
const TABLE_TILT = -90 * DEG;
const TABLE_ELEVATION = 34 * DEG;
const FINISHED_ELEVATION = 56 * DEG;
const ORBIT = 7.5 * DEG;
const BENCH_LIFT = 2.15;
const LINE_LIFT = 0.04;
const TRACE_REGION = {
  minX: 0.66 * PICTURE_WIDTH - PICTURE_WIDTH / 2,
  maxX: 0.97 * PICTURE_WIDTH - PICTURE_WIDTH / 2,
  minY: PICTURE_HEIGHT / 2 - 0.93 * PICTURE_HEIGHT,
  maxY: PICTURE_HEIGHT / 2 - 0.04 * PICTURE_HEIGHT,
};
const PICTURE_HALF: Vec3 = [PICTURE_WIDTH / 2, PICTURE_HEIGHT / 2, 0.5];

export const createPictureScene: SceneFactory = (kit) => {
  const props = new Group();
  props.name = 'picture-props';
  props.visible = false;
  const picture = createPicturePlane();
  const lines = createLineArt(TRACE_REGION);
  lines.mesh.position.z = LINE_LIFT;
  const clay = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.designClay);
  clay.uniforms.uCrease.value = 1;
  clay.uniforms.uRimAmount.value = 0.25;
  clay.uniforms.uRimColor.value.setRGB(1, 0.95, 0.88);
  clay.uniforms.uSweepDir.value.set(1, 0, 0);
  clay.uniforms.uSweepWidth.value = SWEEP_WIDTH_MM;
  clay.uniforms.uSweepColor.value.copy(SWEEP_COLOR);
  props.add(picture.mesh, lines.mesh);
  kit.rig.root.add(props);
  let bench: Workbench | null = null;
  const benchCentre: [number, number, number] = [0, 0, 0];
  const benchHalf: [number, number, number] = [PICTURE_HALF[0], PICTURE_HALF[1], 1];
  const camera = cameraScratch();
  const pin = pinScratch();
  const parallaxRotation: [number, number, number] = [0, 0, 0];
  const centre = new Vector3();
  const size = new Vector3();

  const ensureBench = (): void => {
    if (bench !== null) {
      return;
    }
    const model = kit.assets.model('01');
    if (model === null) {
      return;
    }
    const built = createWorkbench(model.scene, (mesh) => {
      mesh.material = clay.material;
    });
    built.group.position.z = BENCH_LIFT;
    built.group.visible = false;
    props.add(built.group);
    built.bounds.getCenter(centre);
    built.bounds.getSize(size);
    built.group.position.x = -centre.x;
    built.group.position.y = -centre.y;
    setVec(benchCentre, 0, 0, BENCH_LIFT + centre.z);
    setVec(benchHalf, size.x / 2 + 1, size.y / 2 + 1, size.z / 2 + 1);
    bench = built;
    kit.warmUp();
  };

  return {
    id: 'picture',
    requires: ['06', '01'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.visible = false;
    },
    dispose: () => {
      props.removeFromParent();
      picture.dispose();
      lines.dispose();
      bench?.dispose();
      clay.material.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      if (!frame.active) {
        return;
      }
      ensureBench();
      const flat = smoothstep(0.45, 0.6, p);
      const building = smoothstep(0.6, 0.72, p);
      picture.set({
        opacity:
          smoothstep(DARK_UNTIL, 0.2, p) *
          lerp(lerp(1, 0.55, flat), 0.14, building) *
          lerp(1, 0.4, smoothstep(0.82, 0.88, p)),
        saturation: lerp(0.7, 0, progressIn(p, 0.45, 0.56)),
        drain: smoothstep(0.45, 0.58, p),
        halftone: 1,
        time: frame.time,
      });
      lines.setDrawn(progressIn(p, 0.47, 0.6));
      lines.glow.uniforms.uOpacity.value = lerp(1, 0.16, building) * (1 - smoothstep(0.8, 0.86, p));
      lines.mesh.visible = p > 0.46 && p < 0.86;
      const finished = smoothstep(0.86, 0.96, p);
      const sweep = progressIn(p, COMPLETE_SWEEP[0], COMPLETE_SWEEP[1]);
      clay.uniforms.uSweepPos.value = lerp(-benchHalf[0], benchHalf[0], easeInOutSine(sweep));
      clay.uniforms.uSweepAmount.value = SWEEP_AMOUNT * Math.sin(Math.PI * sweep);
      clay.uniforms.uRimAmount.value = lerp(0.25, 0.7, finished);
      clay.uniforms.uRimColor.value.setRGB(
        1,
        lerp(0.95, 0.78, finished),
        lerp(0.88, 0.45, finished),
      );
      if (bench !== null) {
        bench.group.visible = p > 0.6;
        bench.setBuild(progressIn(p, 0.6, 0.88));
      }
    },
    pose: (frame) => {
      const p = frame.progress;
      const lit = smoothstep(DARK_UNTIL, LIT_AT, p);
      const flat = easeInOutCubic(progressIn(p, 0.45, 0.6));
      const parallax =
        lerp(-PARALLAX, PARALLAX, easeInOutSine(progressIn(p, 0.12, 0.45))) * (1 - flat);
      setVec(parallaxRotation, lerp(PICTURE_TILT, TABLE_TILT, flat), parallax, 0);
      copyVec(pin.rotation, parallaxRotation);
      setVec(pin.spin, 0, 0, 0);
      const push = easeInOutSine(progressIn(p, VISION_PUSH[0], VISION_PUSH[1]));
      const lookDown = smoothstep(0.47, 0.64, p);
      const orbit =
        lerp(-ORBIT, ORBIT, easeInOutSine(progressIn(p, 0.55, 1))) * smoothstep(0.5, 0.62, p);
      const onBench = smoothstep(0.56, 0.66, p);
      const finished = easeInOutCubic(progressIn(p, 0.84, 1));
      resetCamera(camera);
      camera.elevation = lerp(TABLE_ELEVATION, FINISHED_ELEVATION, finished) * lookDown;
      camera.azimuth = orbit;
      camera.dolly =
        lerp(VISION_DOLLY, 1, push) *
        lerp(1, isDesktop(frame.viewport) ? 1.06 : 1.02, onBench) *
        lerp(1, 0.97, finished);
      camera.box = 1;
      lerpVec(camera.boxCentre, [0, 0, 0], benchCentre, onBench);
      lerpVec(camera.boxHalf, PICTURE_HALF, benchHalf, onBench);

      return {
        camera,
        pin,
        models: NOTHING,
        enamel: { fill: 1, opacity: 1, lift: 0 },
        envIntensity: lerp(0.55, 0.85, onBench) * lerp(1, 0.8, finished),
        envTurn: lerp(0.4, 1.1, easeInOutSine(progressIn(p, 0.6, 1))),
        key: lerp(1.2, 1.45, finished),
        rim: lerp(1.2, 2.6, finished),
        stageLight: lerp(0.35, 0.7, lit) * lerp(1, 1.2, finished),
        stageOpacity: lit,
      };
    },
  };
};
