import type { Mesh } from 'three';
import { Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import {
  DEG,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressIn,
  smoothstep,
} from '../../engine/easing';
import { isDesktop, modelWeights } from '../../engine/pose';
import { cameraScratch, pinScratch, resetCamera, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import { createGhostMaterial } from '../../stage/ghost-material';
import type { PropPivot } from '../../stage/model-props';
import { ghostTwinOf, meshNamed, ownedCopyOf, pivotAround } from '../../stage/model-props';
import { createSurfaceMaterial } from '../../stage/surface-material';
import { SURFACES } from '../../stage/surfaces';

const NOTHING = modelWeights([]);
const PHONE_ROTATION = [18 * DEG, -26 * DEG, 40 * DEG] as const;
const DESKTOP_ROTATION = [14 * DEG, -24 * DEG, 10 * DEG] as const;
const INSERT_TRAVEL = 24;
const CAP_TRAVEL = 10;
const CAP_SETTLE = 0.3;
const SUPPORT_COUNT = 30;
const SUPPORT_RADIUS = 0.15;
const SUPPORT_RINGS = [0, 0.45, 0.85] as const;
const SUPPORT_PULL = 34;
const FALL_MM = 46;
const GHOST_SMOKE = 0.35;
const TEAR_HOT = new Color(2.6, 1.05, 0.35);
const DISSOLVE_WHITE = new Color(1.2, 1.1, 0.95);
const GREY_TINT: readonly [number, number, number] = [0.3, 0.3, 0.31];
const RED_GREYED = { ...SURFACES.enamelRed, color: GREY_TINT };
const WHITE_GREYED = { ...SURFACES.enamelWhite, color: GREY_TINT };

interface HollowRig {
  root: Group;
  tube: Mesh;
  ghost: Mesh;
  red: PropPivot;
  white: PropPivot;
  cap: PropPivot;
  supports: InstancedMesh;
  supportHomes: readonly Matrix4[];
  tipX: number;
  axisZ: number;
  neckX: number;
  axisY: number;
}

export const createHollowHandleScene: SceneFactory = (kit) => {
  const props = new Group();
  props.name = 'hollow-props';
  props.visible = false;
  kit.rig.root.add(props);
  const tubeMaterial = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.printedGrey);
  const capMaterial = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.printedGrey);
  const redMaterial = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.enamelRed);
  const whiteMaterial = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.enamelWhite);
  const supportMaterial = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.printedGrey);
  const ghost = createGhostMaterial(kit.rig.shared, kit.rig.clip);
  ghost.uniforms.uOpacity.value = GHOST_SMOKE;
  const supportGeometry = new CylinderGeometry(SUPPORT_RADIUS, SUPPORT_RADIUS, 1, 8, 1);
  const scratch = new Matrix4();
  const shift = new Matrix4();
  const turn = new Quaternion();
  const fallAxis = new Vector3(0, 0, 1);
  let rig: HollowRig | null = null;

  const build = (): HollowRig | null => {
    const model = kit.assets.model('03');
    if (model === null) {
      return null;
    }
    const root = new Group();
    const copy = ownedCopyOf(model.scene);
    const tube = meshNamed(copy, 'broom_hollow', '03');
    tube.material = tubeMaterial.material;
    const ghostMesh = ghostTwinOf(tube, ghost.material);
    tube.parent?.add(ghostMesh);
    root.add(copy);
    const red = pivotAround(meshNamed(copy, 'insert_red', '03'), root);
    const white = pivotAround(meshNamed(copy, 'insert_white', '03'), root);
    const cap = pivotAround(meshNamed(copy, 'tip_cap', '03'), root);
    meshNamed(red.pivot, 'insert_red', '03').material = redMaterial.material;
    meshNamed(white.pivot, 'insert_white', '03').material = whiteMaterial.material;
    meshNamed(cap.pivot, 'tip_cap', '03').material = capMaterial.material;
    const inner = red.box.clone().union(white.box);
    const innerRadius = Math.max(0.3, (inner.max.y - inner.min.y) / 2);
    const axisY = (inner.min.y + inner.max.y) / 2;
    const axisZ = (inner.min.z + inner.max.z) / 2;
    const supports = new InstancedMesh(supportGeometry, supportMaterial.material, SUPPORT_COUNT);
    const supportHomes: Matrix4[] = [];
    const position = new Vector3();
    const length = Math.max(1, inner.max.x - inner.min.x - 1.2);
    const scale = new Vector3(1, length, 1);
    turn.setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2);
    for (let index = 0; index < SUPPORT_COUNT; index += 1) {
      const ring = SUPPORT_RINGS[index % SUPPORT_RINGS.length] ?? 0;
      const angle = (index * 2.39996) % (Math.PI * 2);
      const radius = innerRadius * 0.7 * ring;
      position.set(
        (inner.min.x + inner.max.x) / 2,
        axisY + Math.cos(angle) * radius,
        axisZ + Math.sin(angle) * radius,
      );
      const home = new Matrix4().compose(position, turn, scale);
      supportHomes.push(home);
      supports.setMatrixAt(index, home);
    }
    supports.visible = false;
    root.add(supports);
    props.add(root);
    kit.warmUp();
    return {
      root,
      tube,
      ghost: ghostMesh,
      red,
      white,
      cap,
      supports,
      supportHomes,
      tipX: inner.min.x,
      neckX: inner.max.x,
      axisY,
      axisZ,
    };
  };

  const camera = cameraScratch();
  const pin = pinScratch();

  const placeInsert = (insert: PropPivot, p: number, slide: number, side: number): void => {
    insert.pivot.visible = p > 0.1 + side * 0.03;
    const fall = progressIn(p, 0.8 + side * 0.03, 1);
    const drop = fall * fall;
    insert.pivot.position.set(
      insert.home.x - INSERT_TRAVEL * (1 - slide) - 4 * fall,
      insert.home.y - FALL_MM * drop,
      insert.home.z + (side - 0.5) * 6 * fall,
    );
    insert.pivot.quaternion.setFromAxisAngle(fallAxis, (side === 0 ? -1 : 1) * 1.6 * drop);
  };

  return {
    id: 'hollow-handle',
    requires: ['03'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.visible = false;
    },
    dispose: () => {
      props.removeFromParent();
      for (const material of [
        tubeMaterial,
        capMaterial,
        redMaterial,
        whiteMaterial,
        supportMaterial,
      ]) {
        material.material.dispose();
      }
      ghost.material.dispose();
      rig?.supports.dispose();
      supportGeometry.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      if (!frame.active) {
        return;
      }
      rig ??= build();
      if (rig === null) {
        return;
      }
      const slide = easeOutCubic(progressIn(p, 0.1, 0.4));
      placeInsert(rig.red, p, slide, 0);
      placeInsert(rig.white, p, easeOutCubic(progressIn(p, 0.13, 0.43)), 1);
      const capIn = easeOutCubic(progressIn(p, 0.4, 0.47));
      rig.cap.pivot.visible = p > 0.4;
      const settle = Math.sin(Math.PI * progressIn(p, 0.46, 0.5)) * CAP_SETTLE;
      rig.cap.pivot.position.set(
        rig.cap.home.x - CAP_TRAVEL * (1 - capIn) + settle,
        rig.cap.home.y,
        rig.cap.home.z,
      );
      const solid = smoothstep(0.54, 0.58, p);
      rig.ghost.visible = solid < 1;
      ghost.uniforms.uOpacity.value = GHOST_SMOKE * (1 - solid);
      rig.tube.visible = solid > 0;
      const t = tubeMaterial.uniforms;
      t.uRevealOn.value = solid > 0 && solid < 1 ? 1 : 0;
      t.uRevealCut.value = 1;
      t.uRevealAxis.value.set(-1, 0, 0);
      t.uRevealAxisScale.value = 1 / 44;
      t.uRevealAxisOffset.value = 0.5;
      t.uRevealNoiseAmp.value = 0.4;
      t.uRevealProgress.value = lerp(-0.2, 1.2, solid);
      t.uBandColor.value.copy(DISSOLVE_WHITE);
      t.uBackDark.value = 0.85;
      t.uTear.value = smoothstep(0.58, 0.8, p);
      t.uTearY.value = rig.axisY;
      t.uTearFrom.value = rig.tipX + 0.4;
      t.uTearTo.value = rig.neckX;
      t.uTearColor.value.copy(TEAR_HOT).multiplyScalar(1 - smoothstep(0.82, 0.95, p) * 0.7);
      const pull = smoothstep(0.52, 0.58, p);
      rig.supports.visible = p > 0.47 && pull < 1;
      if (rig.supports.visible) {
        shift.makeTranslation(-SUPPORT_PULL * pull, 0, 0);
        rig.supportHomes.forEach((home, index) => {
          scratch.multiplyMatrices(shift, home);
          rig?.supports.setMatrixAt(index, scratch);
        });
        rig.supports.instanceMatrix.needsUpdate = true;
      }
      const grey = smoothstep(0.82, 1, p);
      redMaterial.setLook(SURFACES.enamelRed, RED_GREYED, grey);
      whiteMaterial.setLook(SURFACES.enamelWhite, WHITE_GREYED, grey);
    },
    pose: (frame) => {
      const p = frame.progress;
      const desktop = isDesktop(frame.viewport);
      const rotation = desktop ? DESKTOP_ROTATION : PHONE_ROTATION;
      resetCamera(camera);
      camera.box = easeInOutCubic(progressIn(p, 0.05, 0.22));
      camera.azimuth = lerp(-5 * DEG, 5 * DEG, p);
      const tipX = rig?.tipX ?? -21;
      const neckX = rig?.neckX ?? -4;
      setVec(camera.boxCentre, (tipX + neckX) / 2, rig?.axisY ?? 0, rig?.axisZ ?? 0);
      setVec(camera.boxHalf, (neckX - tipX) / 2 + 1.2, 3.2, 2.6);
      setVec(pin.rotation, rotation[0], rotation[1], rotation[2]);
      return {
        camera,
        pin,
        models: NOTHING,
        envIntensity: 0.8,
        envTurn: lerp(0.1, 0.6, p),
        key: 1.5,
        rim: 1.4,
        graze: 0.5,
        grazeElevation: 26 * DEG,
        stageLight: 0.6,
        stageOpacity: smoothstep(0, 0.04, p) * (1 - smoothstep(0.97, 1, p)),
      };
    },
  };
};
