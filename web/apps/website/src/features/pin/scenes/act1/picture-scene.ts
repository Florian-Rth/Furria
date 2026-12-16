import { Group, Vector3 } from 'three';
import { DEG, easeInOutCubic, lerp, progressIn, smoothstep } from '../../engine/easing';
import { HERO_ROTATION, isDesktop, modelWeights } from '../../engine/pose';
import { cameraScratch, lerpVec, pinScratch, resetCamera, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import type { Vec3 } from '../../engine/vec';
import { createLineArt } from '../../stage/line-art';
import { createPicturePlane, PICTURE_HEIGHT, PICTURE_WIDTH } from '../../stage/picture-plane';
import { createSurfaceMaterial } from '../../stage/surface-material';
import { SURFACES } from '../../stage/surfaces';
import type { Workbench } from '../../stage/workbench';
import { createWorkbench } from '../../stage/workbench';

const ONLY_06 = modelWeights(['06']);
const NOTHING = modelWeights([]);
const SILHOUETTE_YAW = 10 * DEG;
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
          smoothstep(0.13, 0.19, p) *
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
      clay.uniforms.uRimAmount.value = lerp(0.25, 0.6, finished);
      clay.uniforms.uRimColor.value.setRGB(
        1,
        lerp(0.95, 0.78, finished),
        lerp(0.88, 0.45, finished),
      );
      if (bench !== null) {
        bench.group.visible = p > 0.6;
        const landed = bench.setBuild(progressIn(p, 0.6, 0.88));
        kit.writeCounter('rebuild-parts', landed);
      }
    },
    pose: (frame) => {
      const p = frame.progress;
      const toPicture = smoothstep(0.155, 0.19, p);
      const flat = smoothstep(0.45, 0.6, p);
      const parallax = lerp(-PARALLAX, PARALLAX, progressIn(p, 0.15, 0.45)) * (1 - flat);
      const silhouetteYaw = lerp(-SILHOUETTE_YAW, SILHOUETTE_YAW, progressIn(p, 0, 0.15));
      setVec(parallaxRotation, lerp(PICTURE_TILT, TABLE_TILT, flat), parallax, 0);
      lerpVec(pin.rotation, HERO_ROTATION, parallaxRotation, toPicture);
      setVec(pin.spin, 0, silhouetteYaw * (1 - toPicture), 0);
      const lookDown = smoothstep(0.47, 0.64, p);
      const orbit = lerp(-ORBIT, ORBIT, progressIn(p, 0.55, 1)) * smoothstep(0.5, 0.62, p);
      const onBench = smoothstep(0.56, 0.66, p);
      const finished = easeInOutCubic(progressIn(p, 0.84, 1));
      resetCamera(camera);
      camera.elevation = lerp(TABLE_ELEVATION, FINISHED_ELEVATION, finished) * lookDown;
      camera.azimuth = orbit;
      camera.dolly =
        lerp(1, isDesktop(frame.viewport) ? 1.06 : 0.98, onBench) * lerp(1, 0.9, finished);
      camera.box = toPicture;
      lerpVec(camera.boxCentre, [0, 0, 0], benchCentre, onBench);
      lerpVec(camera.boxHalf, PICTURE_HALF, benchHalf, onBench);

      return {
        camera,
        pin,
        models: p < 0.17 ? ONLY_06 : NOTHING,
        enamel: { fill: 1, opacity: 1, lift: 0 },
        envIntensity: lerp(0.02, 0.85, toPicture),
        envTurn: lerp(-0.6, 0.4, toPicture),
        key: lerp(0, 1.2, toPicture),
        rim: lerp(4.5 * (1 - smoothstep(0.11, 0.165, p)), 1.2, toPicture),
        stageLight: lerp(0.35, 0.7, toPicture),
        stageOpacity: smoothstep(0, 0.05, p),
      };
    },
  };
};
