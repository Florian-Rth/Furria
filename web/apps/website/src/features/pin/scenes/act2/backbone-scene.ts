import type { Mesh } from 'three';
import {
  Box3,
  Color,
  Euler,
  Group,
  PlaneGeometry,
  Quaternion,
  Mesh as ThreeMesh,
  Vector3,
} from 'three';
import { DEG, lerp, progressIn, smoothstep } from '../../engine/easing';
import { isDesktop, modelWeights } from '../../engine/pose';
import { cameraScratch, pinScratch, resetCamera, setVec } from '../../engine/pose-scratch';
import { framedHeight, framedY } from '../../engine/screen-frame';
import type { SceneFactory } from '../../engine/section-scene';
import { CUT_EDGES } from '../../engine/section-scene';
import { createGhostMaterial } from '../../stage/ghost-material';
import type { GlowMaterial } from '../../stage/glow-material';
import { createGlowMaterial } from '../../stage/glow-material';
import { ghostTwinOf } from '../../stage/model-props';
import { createMonumentNumeral } from '../../stage/monument-numeral';
import { SURFACES } from '../../stage/surfaces';

const CLAY_ONLY = modelWeights(['06']);
const CLAY_AND_CORE = modelWeights(['06', '08']);
const ROTATION = [10 * DEG, -14 * DEG, 24 * DEG] as const;
const XRAY_YAW = 25 * DEG;
const SCAN_FROM = -22.5;
const SCAN_TO = 22.5;
const IGNITIONS = [-0.3, 6.2] as const;
const CORE_CYAN = new Color(0.212, 0.799, 1);
const SCAN_GLOW = new Color(0.55, 1.5, 1.9);
const GHOST_COOL = new Color(0.72, 0.9, 1.05);
const PHONE_MONUMENT = { x: 0.5, y: 0.68, height: 0.15 } as const;
const DESKTOP_MONUMENT = { x: 0.71, y: 0.5, height: 0.42 } as const;
const MONUMENT_BEHIND = 46;
const MONUMENT_MM = 10;
const COUNT_TO = 32;
const FLIP: readonly [number, number] = [0.3, 0.42];
const XRAY: readonly [number, number] = [0.42, 0.6];
const SCAN: readonly [number, number] = [0.45, 0.9];

interface Halo {
  mesh: ThreeMesh;
  glow: GlowMaterial;
}

export const createBackboneScene: SceneFactory = (kit) => {
  const props = new Group();
  props.name = 'backbone-props';
  props.visible = false;
  kit.rig.root.add(props);
  const monument = createMonumentNumeral({
    height: MONUMENT_MM,
    look: SURFACES.nickel,
    shared: kit.rig.shared,
    clip: kit.rig.clip,
  });
  monument.setText('1');
  monument.setFade(0);
  kit.scene.add(monument.mesh);
  const xrayGhost = createGhostMaterial(kit.rig.shared, kit.rig.clip);
  xrayGhost.uniforms.uColor.value.copy(GHOST_COOL);
  xrayGhost.uniforms.uCutOn.value = 1;
  xrayGhost.uniforms.uCutKeep.value = -1;
  const haloGeometry = new PlaneGeometry(1, 1);
  const halos: Halo[] = IGNITIONS.map(() => {
    const glow = createGlowMaterial('radial', CORE_CYAN.clone().multiplyScalar(1.6));
    const mesh = new ThreeMesh(haloGeometry, glow.material);
    mesh.renderOrder = 4;
    return { mesh, glow };
  });
  props.add(...halos.map((halo) => halo.mesh));
  let xray: Mesh | null = null;
  let haloSized = false;
  const unturn = new Quaternion();
  const camera = cameraScratch();
  const pin = pinScratch();
  const turn = new Euler();
  const screen = new Vector3();
  const toward = new Vector3();
  const tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -20 * DEG);
  const frameBox = new Box3();
  const turned = new Vector3();
  let frameSource: readonly Vector3[] | null = null;
  const frameCentre: [number, number, number] = [0, 0, 0];
  const frameHalf: [number, number, number] = [0, 0, 0];

  const measureFrame = (): void => {
    const outline = kit.rig.outline();
    if (frameSource === outline) {
      return;
    }
    frameSource = outline;
    frameBox.makeEmpty();
    turn.set(ROTATION[0], ROTATION[1], ROTATION[2]);
    for (const source of outline) {
      frameBox.expandByPoint(turned.copy(source).applyEuler(turn));
    }
    frameBox.getCenter(turned);
    setVec(frameCentre, turned.x, turned.y, turned.z);
    frameBox.getSize(turned);
    setVec(frameHalf, turned.x / 2, turned.y / 2, turned.z / 2);
  };

  const ensureTwin = (): void => {
    if (xray !== null) {
      return;
    }
    const metal = kit.rig.metal();
    if (metal === null) {
      return;
    }
    xray = ghostTwinOf(metal, xrayGhost.material);
    props.add(xray);
    kit.warmUp();
  };

  const sizeHalos = (): void => {
    const cores = kit.rig.reinforcementMeshes();
    if (haloSized || cores.length < halos.length) {
      return;
    }
    const box = new Box3();
    const centre = new Vector3();
    const size = new Vector3();
    cores.forEach((core, index) => {
      const halo = halos[index];
      if (halo === undefined) {
        return;
      }
      box.setFromObject(core);
      kit.rig.root.worldToLocal(box.getCenter(centre));
      box.getSize(size);
      halo.mesh.position.copy(centre);
      halo.mesh.position.z += 3;
      halo.mesh.scale.setScalar(Math.max(size.x, size.y) * 1.3);
    });
    haloSized = true;
  };

  const placeMonument = (desktop: boolean): void => {
    const spot = desktop ? DESKTOP_MONUMENT : PHONE_MONUMENT;
    const cam = kit.camera;
    screen.set(spot.x * 2 - 1, 1 - framedY(spot.y) * 2, 0.5).unproject(cam);
    toward.copy(screen).sub(cam.position).normalize();
    const depth = cam.position.distanceTo(kit.rig.root.position) + MONUMENT_BEHIND;
    monument.mesh.position.copy(cam.position).addScaledVector(toward, depth);
    monument.mesh.quaternion.copy(cam.quaternion).multiply(tilt);
    const visible = 2 * depth * Math.tan((cam.fov * DEG) / 2);
    monument.mesh.scale.setScalar((visible * framedHeight(spot.height)) / MONUMENT_MM);
  };

  return {
    id: 'backbone',
    requires: ['06', '08'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.visible = false;
      monument.setFade(0);
    },
    dispose: () => {
      props.removeFromParent();
      monument.mesh.removeFromParent();
      monument.dispose();
      xrayGhost.material.dispose();
      haloGeometry.dispose();
      for (const glow of halos) {
        glow.glow.material.dispose();
      }
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      if (!frame.active) {
        monument.setFade(0);
        return;
      }
      ensureTwin();
      const surface = kit.rig.surface.uniforms;
      surface.uCrease.value = 1;
      surface.uRimAmount.value = 0.25;
      surface.uRimColor.value.setRGB(1, 0.95, 0.88);
      const count = 1 + Math.floor((COUNT_TO - 1) * progressIn(p, 0, 0.25));
      monument.setText(String(count));
      monument.setFade(smoothstep(0, 0.04, p) * (1 - smoothstep(0.235, 0.26, p)));
      placeMonument(isDesktop(frame.viewport));
      const scan = lerp(SCAN_FROM, SCAN_TO, smoothstep(SCAN[0], SCAN[1], p));
      const scanning = p > XRAY[0];
      if (xray !== null) {
        xray.visible = scanning;
      }
      xrayGhost.uniforms.uCutPos.value = scan;
      const scanIn = smoothstep(XRAY[0], SCAN[0] + 0.02, p);
      xrayGhost.uniforms.uOpacity.value = 0.55 * scanIn;
      if (scanning) {
        surface.uCutOn.value = 1;
        surface.uCutAxis.value.set(1, 0, 0);
        surface.uCutPos.value = scan;
        surface.uCutKeep.value = 1;
        surface.uCutGlow.value.copy(SCAN_GLOW).multiplyScalar(scanIn);
        surface.uCutGlowWidth.value = 0.7;
        surface.uBackDark.value = 0.6;
      }
      sizeHalos();
      const cores = kit.rig.reinforcements();
      unturn.copy(kit.rig.root.quaternion).invert();
      IGNITIONS.forEach((at, index) => {
        const lit = scanning ? smoothstep(at - 0.5, at + 2.5, scan) : 0;
        const material = cores[index];
        if (material !== undefined) {
          material.uniforms.uPulse.value = 2.2 * lit;
          material.uniforms.uPulseColor.value.copy(CORE_CYAN);
        }
        const halo = halos[index];
        if (halo !== undefined) {
          halo.mesh.visible = lit > 0.01;
          halo.glow.uniforms.uOpacity.value = 0.45 * lit;
          halo.mesh.quaternion.copy(kit.camera.quaternion).premultiply(unturn);
        }
      });
    },
    pose: (frame) => {
      const p = frame.progress;
      const flip = progressIn(p, FLIP[0], FLIP[1]);
      const flipSpin = Math.PI * (1 - Math.cos(2 * Math.PI * flip)) * 0.5;
      const flipping = Math.sin(Math.PI * flip);
      const xray = smoothstep(XRAY[0], XRAY[1], p);
      measureFrame();
      resetCamera(camera);
      camera.box = 1;
      camera.boxWorld = 1;
      setVec(camera.boxCentre, frameCentre[0], frameCentre[1], frameCentre[2]);
      setVec(camera.boxHalf, frameHalf[0], frameHalf[1], frameHalf[2]);
      camera.azimuth = XRAY_YAW * xray;
      camera.dolly = lerp(1, 1.04, xray) * lerp(1, 1.12, flipping);
      setVec(pin.rotation, ROTATION[0], ROTATION[1], ROTATION[2]);
      setVec(pin.position, 0, 0, 0);
      setVec(pin.spin, 0, flipSpin, 0);
      pin.scale = 1;

      return {
        camera,
        pin,
        surface: SURFACES.designClay,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: p > XRAY[0] ? CLAY_AND_CORE : CLAY_ONLY,
        envIntensity: lerp(0.9, 0.5, xray),
        envTurn: lerp(0.2, 0.7, p),
        key: lerp(1.3, 0.6, xray),
        rim: lerp(1.2, 0.8, xray),
        stageLight: lerp(0.7, 0.35, xray),
        stageOpacity: smoothstep(0, 0.04, p) * (1 - smoothstep(0.97, 1, p)),
      };
    },
  };
};
