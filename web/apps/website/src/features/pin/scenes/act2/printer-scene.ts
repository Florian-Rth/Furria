import type { Object3D } from 'three';
import { Color, Group, Mesh, PlaneGeometry } from 'three';
import { DEG, lerp, progressIn, smoothstep } from '../../engine/easing';
import type { StageRect } from '../../engine/pose';
import { isDesktop, modelWeights, stageRectOf } from '../../engine/pose';
import { cameraScratch, pinScratch, resetCamera, setVec } from '../../engine/pose-scratch';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import { createGlowMaterial } from '../../stage/glow-material';
import { createHairMacro, HAIR_RADIUS } from '../../stage/hair';
import { meshesOf, ownedCopyOf } from '../../stage/model-props';
import { createMonumentNumeral } from '../../stage/monument-numeral';
import { createSurfaceMaterial } from '../../stage/surface-material';
import { SURFACES } from '../../stage/surfaces';

const NOTHING = modelWeights([]);
const PRINT_ROTATION = [14 * DEG, -16 * DEG, 18 * DEG] as const;
const TURN = 15 * DEG;
const SWAP = 0.55;
const SHEET_FROM = -11;
const SHEET_TO = 11;
const SHEET_SPAN = SHEET_TO - SHEET_FROM;
const HOT_WHITE = new Color(2.2, 1.9, 1.5);
const VIOLET = new Color(0.9, 0.62, 1.6);
const SHEET_LIGHT = new Color(0.85, 0.7, 1.4).multiplyScalar(2.2);
const MONUMENT_HEIGHT = 7.5;
const MONUMENT_Y = -HAIR_RADIUS - 9;
const MONUMENT_Z = -4;
const PARALLAX_MM = 3;
const MACRO_HALF_PHONE = [11, 13.5, 8] as const;
const MACRO_HALF_DESKTOP = [14, 14.5, 8] as const;
const MACRO_CENTRE_Y = -5.5;
const MACRO_RECT_PHONE: StageRect = { x: 0, y: 0.07, width: 1, height: 0.54 };

export const createPrinterScene: SceneFactory = (kit) => {
  const props = new Group();
  props.name = 'printer-props';
  props.visible = false;
  const grey = createSurfaceMaterial(kit.rig.shared, kit.rig.clip, SURFACES.printedGrey);
  const hair = createHairMacro(kit.rig.shared, kit.rig.clip);
  const monument = createMonumentNumeral({
    height: MONUMENT_HEIGHT,
    look: SURFACES.gold,
    shared: kit.rig.shared,
    clip: kit.rig.clip,
  });
  monument.setText('0,019');
  monument.mesh.position.set(0, MONUMENT_Y, MONUMENT_Z);
  monument.mesh.rotation.x = -14 * DEG;
  const sheet = createGlowMaterial('band', SHEET_LIGHT.clone(), 0.25);
  const sheetMesh = new Mesh(new PlaneGeometry(58, 1.6), sheet.material);
  sheetMesh.renderOrder = 3;
  sheetMesh.position.z = 2.6;
  const macro = new Group();
  macro.add(hair.group, monument.mesh);
  props.add(macro, sheetMesh);
  kit.rig.root.add(props);
  let print: Object3D | null = null;
  const camera = cameraScratch();
  const pin = pinScratch();

  const ensurePrint = (): void => {
    if (print !== null) {
      return;
    }
    const model = kit.assets.model('02');
    if (model === null) {
      return;
    }
    const copy = ownedCopyOf(model.scene);
    for (const mesh of meshesOf(copy)) {
      mesh.material = grey.material;
    }
    props.add(copy);
    print = copy;
    kit.warmUp();
  };

  return {
    id: 'printer',
    requires: ['02'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.visible = false;
    },
    dispose: () => {
      props.removeFromParent();
      grey.material.dispose();
      hair.dispose();
      monument.dispose();
      sheet.material.dispose();
      sheetMesh.geometry.dispose();
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      if (!frame.active) {
        return;
      }
      ensurePrint();
      const printing = p < SWAP;
      if (print !== null) {
        print.visible = printing;
      }
      macro.visible = !printing;
      const u = grey.uniforms;
      const dissolve = progressIn(p, 0, 0.1);
      u.uRevealOn.value = dissolve < 1 ? 1 : 0;
      u.uRevealCut.value = 1;
      u.uRevealAxis.value.set(1, 0, 0);
      u.uRevealAxisScale.value = 1 / 46;
      u.uRevealAxisOffset.value = 0.5;
      u.uRevealNoiseAmp.value = 0.3;
      u.uRevealNoiseFreq.value = 1.7;
      u.uRevealSoft.value = 0.01;
      u.uRevealProgress.value = lerp(-0.2, 1.2, dissolve);
      u.uBandColor.value.copy(HOT_WHITE);
      u.uBandWidth.value = 0.018;
      const sheetAt = lerp(SHEET_FROM, SHEET_TO, smoothstep(0.45, 0.55, p));
      const sweeping = p > 0.44 && p < 0.56;
      u.uLayerAmp.value = 0.45;
      u.uLayerH.value = 0.45;
      u.uLayerAxis.value.set(0, 1, 0);
      u.uLayerNoise.value = 0;
      u.uLayerFrom.value = p < 0.45 ? -1e4 : sheetAt;
      u.uSliceOn.value = 0;
      if (sweeping) {
        u.uRevealOn.value = 1;
        u.uRevealCut.value = 0;
        u.uRevealAxis.value.set(0, 1, 0);
        u.uRevealAxisScale.value = 1 / SHEET_SPAN;
        u.uRevealAxisOffset.value = -SHEET_FROM / SHEET_SPAN;
        u.uRevealNoiseAmp.value = 0;
        u.uRevealProgress.value = (sheetAt - SHEET_FROM) / SHEET_SPAN;
        u.uRevealSoft.value = 0.005;
        u.uBandColor.value.copy(VIOLET);
        u.uBandWidth.value = 0.4 / SHEET_SPAN;
      }
      sheetMesh.visible = sweeping;
      sheetMesh.position.y = sheetAt;
      sheet.uniforms.uOpacity.value = Math.sin(Math.PI * progressIn(p, 0.44, 0.56));
      hair.setDots(
        progressIn(p, 0.58, 0.75),
        progressIn(p, 0.75, 0.9),
        lerp(0.6, 1, smoothstep(0.58, 0.7, p)),
      );
      const drift = progressIn(p, 0.55, 1) - 0.5;
      hair.group.position.x = PARALLAX_MM * drift;
      hair.setShine(kit.camera.position.y);
      monument.mesh.position.x = -PARALLAX_MM * 1.4 * drift;
      monument.setFade(smoothstep(0.68, 0.78, p));
    },
    pose: (frame) => {
      const p = frame.progress;
      const printing = p < SWAP;
      const spin = printing ? lerp(-TURN / 2, TURN / 2, progressIn(p, 0.05, 0.5)) : 0;
      const swapDip = smoothstep(SWAP - 0.035, SWAP, p) * (1 - smoothstep(SWAP, SWAP + 0.035, p));
      resetCamera(camera);
      if (printing) {
        setVec(pin.rotation, PRINT_ROTATION[0], PRINT_ROTATION[1], PRINT_ROTATION[2]);
      } else {
        const half = isDesktop(frame.viewport) ? MACRO_HALF_DESKTOP : MACRO_HALF_PHONE;
        setVec(pin.rotation, 0, 0, 0);
        camera.box = 1;
        setVec(camera.boxCentre, 0, MACRO_CENTRE_Y, 0);
        setVec(camera.boxHalf, half[0], half[1], half[2]);
      }
      setVec(pin.spin, 0, spin, 0);

      const macroPhone = !printing && !isDesktop(frame.viewport);
      return {
        camera,
        pin,
        rect: macroPhone ? MACRO_RECT_PHONE : stageRectOf('split', frame.viewport),
        models: NOTHING,
        envIntensity: printing ? 0.95 : 0.8,
        envTurn: printing ? lerp(-0.3, 0.5, p) : 0.3,
        key: printing ? 2.2 : 1.6,
        rim: printing ? 1.2 : 1.6,
        graze: 1,
        grazeElevation: printing ? 8 * DEG : 24 * DEG,
        stageLight: printing ? 0.6 : 0.35,
        stageOpacity: smoothstep(0, 0.04, p) * (1 - swapDip) * (1 - smoothstep(0.97, 1, p)),
      };
    },
  };
};
