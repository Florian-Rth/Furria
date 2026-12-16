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
const GROWTH = 1.1;
const XRAY_YAW = 25 * DEG;
const SCAN_FROM = -22.5;
const SCAN_TO = 22.5;
const IGNITIONS = [-0.3, 6.2] as const;
const CORE_CYAN = new Color(0.212, 0.799, 1);
const SCAN_GLOW = new Color(0.55, 1.5, 1.9);
const GHOST_COOL = new Color(0.72, 0.9, 1.05);
const TICK_GOLD = new Color(1, 0.78, 0.42).multiplyScalar(1.4);
const COUNT_TO = 32;
const TIP_X = -21.42;
const CROWN_X = 21.42;
const TICK_HEIGHT = 3.2;
const TICK_WIDTH = 0.32;
const RULER_GAP = 3.5;
const COMPARE_OPACITY = 0.3;
const COMPARE_WARM = new Color(1, 0.9, 0.74);
const PHONE_MONUMENT = { x: 0.5, y: 0.7, height: 0.17 } as const;
const DESKTOP_MONUMENT = { x: 0.71, y: 0.5, height: 0.42 } as const;
const MONUMENT_BEHIND = 46;
const MONUMENT_MM = 10;

interface Halo {
  mesh: ThreeMesh;
  glow: GlowMaterial;
}

interface Tick {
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
  const ruler = new Group();
  ruler.name = 'backbone-ruler';
  const tickGeometry = new PlaneGeometry(1, 1);
  const tickOf = (): Tick => {
    const glow = createGlowMaterial('band', TICK_GOLD.clone(), 0.1);
    const mesh = new ThreeMesh(tickGeometry, glow.material);
    mesh.renderOrder = 6;
    ruler.add(mesh);
    return { mesh, glow };
  };
  const tipTick = tickOf();
  const oldTick = tickOf();
  const newTick = tickOf();
  const base = tickOf();
  const span = tickOf();
  tipTick.mesh.rotation.z = Math.PI / 2;
  oldTick.mesh.rotation.z = Math.PI / 2;
  newTick.mesh.rotation.z = Math.PI / 2;
  const compareGhost = createGhostMaterial(kit.rig.shared, kit.rig.clip);
  compareGhost.uniforms.uColor.value.copy(COMPARE_WARM);
  const compare = new Group();
  compare.name = 'backbone-compare';
  compare.visible = false;
  props.add(compare);
  let compareTwin: Mesh | null = null;
  let lowest = -10;
  let lowestSource: readonly Vector3[] | null = null;
  ruler.visible = false;
  kit.scene.add(ruler);
  props.add(...halos.map((halo) => halo.mesh));
  let xray: Mesh | null = null;
  let haloSized = false;
  const unturn = new Quaternion();
  const camera = cameraScratch();
  const pin = pinScratch();
  const turn = new Euler();
  const anchor = new Vector3();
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
    compareTwin = ghostTwinOf(metal, compareGhost.material);
    compare.add(compareTwin);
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
    screen.set(spot.x * 2 - 1, 1 - spot.y * 2, 0.5).unproject(cam);
    toward.copy(screen).sub(cam.position).normalize();
    const depth = cam.position.distanceTo(kit.rig.root.position) + MONUMENT_BEHIND;
    monument.mesh.position.copy(cam.position).addScaledVector(toward, depth);
    monument.mesh.quaternion.copy(cam.quaternion).multiply(tilt);
    const visible = 2 * depth * Math.tan((cam.fov * DEG) / 2);
    monument.mesh.scale.setScalar((visible * spot.height) / MONUMENT_MM);
  };

  const placeCompare = (p: number, scale: number): void => {
    const shown = smoothstep(0.31, 0.35, p) * (1 - smoothstep(0.48, 0.52, p));
    compare.visible = compareTwin !== null && shown > 0.001;
    compareGhost.uniforms.uOpacity.value = COMPARE_OPACITY * shown;
    compare.scale.setScalar(1 / GROWTH / scale);
    compare.position.set((TIP_X * (scale - 1 / GROWTH)) / scale, 0, 0);
  };

  const placeRuler = (p: number): void => {
    const shown = smoothstep(0.31, 0.36, p) * (1 - smoothstep(0.48, 0.52, p));
    ruler.visible = shown > 0.001;
    if (!ruler.visible) {
      return;
    }
    ruler.position.set(0, 0, 0);
    ruler.quaternion.setFromEuler(turn.set(ROTATION[0], ROTATION[1], ROTATION[2]));
    const outline = kit.rig.outline();
    if (lowestSource !== outline) {
      lowestSource = outline;
      lowest = 0;
      for (const source of outline) {
        lowest = Math.min(lowest, source.y);
      }
    }
    const y = lowest - RULER_GAP;
    const oldCrown = TIP_X * (1 - 1 / GROWTH) + CROWN_X / GROWTH;
    const grown = smoothstep(0.32, 0.48, p);
    const crownNow = lerp(oldCrown, CROWN_X, grown);
    tipTick.mesh.position.set(TIP_X, y, 0);
    tipTick.mesh.scale.set(TICK_HEIGHT, TICK_WIDTH, 1);
    oldTick.mesh.position.set(oldCrown, y, 0);
    oldTick.mesh.scale.set(TICK_HEIGHT * 0.7, TICK_WIDTH, 1);
    newTick.mesh.position.set(crownNow, y, 0);
    newTick.mesh.scale.set(TICK_HEIGHT, TICK_WIDTH, 1);
    base.mesh.position.set((TIP_X + oldCrown) / 2, y, 0);
    base.mesh.scale.set(oldCrown - TIP_X, TICK_WIDTH * 0.7, 1);
    span.mesh.position.set((oldCrown + crownNow) / 2, y, 0);
    span.mesh.scale.set(Math.max(0.01, crownNow - oldCrown), TICK_WIDTH * 1.4, 1);
    tipTick.glow.uniforms.uOpacity.value = 0.45 * shown;
    oldTick.glow.uniforms.uOpacity.value = 0.45 * shown;
    base.glow.uniforms.uOpacity.value = 0.3 * shown;
    newTick.glow.uniforms.uOpacity.value = shown * grown;
    span.glow.uniforms.uOpacity.value = shown * grown;
  };

  return {
    id: 'backbone',
    requires: ['06', '08'],
    edges: CUT_EDGES,
    enter: () => {},
    exit: () => {
      props.visible = false;
      monument.setFade(0);
      ruler.visible = false;
    },
    dispose: () => {
      props.removeFromParent();
      ruler.removeFromParent();
      monument.mesh.removeFromParent();
      monument.dispose();
      xrayGhost.material.dispose();
      haloGeometry.dispose();
      tickGeometry.dispose();
      compareGhost.material.dispose();
      for (const glow of [...halos, tipTick, oldTick, newTick, base, span]) {
        glow.glow.material.dispose();
      }
    },
    update: (frame) => {
      const p = frame.progress;
      props.visible = frame.active;
      if (!frame.active) {
        monument.setFade(0);
        ruler.visible = false;
        return;
      }
      ensureTwin();
      const surface = kit.rig.surface.uniforms;
      surface.uCrease.value = 1;
      surface.uRimAmount.value = 0.25;
      surface.uRimColor.value.setRGB(1, 0.95, 0.88);
      const count = 1 + Math.floor((COUNT_TO - 1) * progressIn(p, 0, 0.25));
      monument.setText(String(count));
      monument.setFade(smoothstep(0, 0.04, p) * (1 - smoothstep(0.26, 0.31, p)));
      placeMonument(isDesktop(frame.viewport));
      placeRuler(p);
      placeCompare(p, lerp(1 / GROWTH, 1, smoothstep(0.32, 0.48, p)));
      const scan = lerp(SCAN_FROM, SCAN_TO, smoothstep(0.62, 0.92, p));
      const scanning = p > 0.6;
      if (xray !== null) {
        xray.visible = scanning;
      }
      xrayGhost.uniforms.uCutPos.value = scan;
      xrayGhost.uniforms.uOpacity.value = 0.55;
      if (scanning) {
        surface.uCutOn.value = 1;
        surface.uCutAxis.value.set(1, 0, 0);
        surface.uCutPos.value = scan;
        surface.uCutKeep.value = 1;
        surface.uCutGlow.value.copy(SCAN_GLOW);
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
      const grow = smoothstep(0.32, 0.48, p);
      const flip = progressIn(p, 0.5, 0.6);
      const flipSpin = Math.PI * (1 - Math.cos(2 * Math.PI * flip)) * 0.5;
      const flipping = Math.sin(Math.PI * flip);
      const xray = smoothstep(0.6, 0.75, p);
      const scale = lerp(1 / GROWTH, 1, grow);
      anchor.set(TIP_X, 0, 0).applyEuler(turn.set(ROTATION[0], ROTATION[1], ROTATION[2]));
      measureFrame();
      resetCamera(camera);
      camera.box = 1;
      camera.boxWorld = 1;
      setVec(camera.boxCentre, frameCentre[0], frameCentre[1], frameCentre[2]);
      setVec(camera.boxHalf, frameHalf[0], frameHalf[1], frameHalf[2]);
      camera.azimuth = XRAY_YAW * xray;
      camera.dolly = lerp(1, 1.04, xray) * lerp(1, 1.12, flipping);
      setVec(pin.rotation, ROTATION[0], ROTATION[1], ROTATION[2]);
      setVec(pin.position, anchor.x * (1 - scale), anchor.y * (1 - scale), anchor.z * (1 - scale));
      setVec(pin.spin, 0, flipSpin, 0);
      pin.scale = scale;

      return {
        camera,
        pin,
        surface: SURFACES.designClay,
        enamel: { fill: 0, opacity: 1, lift: 0 },
        models: p > 0.6 ? CLAY_AND_CORE : CLAY_ONLY,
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
