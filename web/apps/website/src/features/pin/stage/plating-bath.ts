import type { Camera, Matrix4, Mesh, Object3D, Plane, Vector3 as Vector3Type } from 'three';
import {
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Group,
  PlaneGeometry,
  Mesh as ThreeMesh,
  TubeGeometry,
  Vector3,
} from 'three';
import type { BathFrame, BathProps, BathTone } from './bath-props';
import { createBathFrame, createBathProps } from './bath-props';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial, createShadeMaterial } from './glow-material';
import type { GlassMaterial, LiquidMaterial } from './plating-materials';
import { createGlassMaterial, createLiquidMaterial } from './plating-materials';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import type { SurfaceLook } from './surfaces';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export const TANK = { left: -112, right: 42, bottom: -72, top: 50, depth: 88 } as const;
export const LIQUID_TOP = 34;
export const ANODE = { x: -84, y: -12, width: 34, height: 104, yaw: 1.05 } as const;
export const SUPPLY = { x: -186, y: -49, z: -12, width: 82, height: 46, depth: 58 } as const;
export const RIM_CLAMP = { x: 0, y: TANK.top, z: -TANK.depth / 2 } as const;
export const HANGER_BAR_Y = 53;
export const PIN_TOP_Y = 22;

const BODY_LOOK: SurfaceLook = {
  color: [0.045, 0.048, 0.055],
  metalness: 0.2,
  roughness: 0.42,
  envIntensity: 0.9,
};
const PANEL_LOOK: SurfaceLook = {
  color: [0.012, 0.014, 0.016],
  metalness: 0.3,
  roughness: 0.18,
  envIntensity: 1.1,
};
const KNOB_LOOK: SurfaceLook = {
  color: [0.58, 0.58, 0.6],
  metalness: 1,
  roughness: 0.32,
  envIntensity: 1,
};
const RED_LOOK: SurfaceLook = {
  color: [0.5, 0.035, 0.03],
  metalness: 0,
  roughness: 0.38,
  envIntensity: 1,
};
const BLACK_LOOK: SurfaceLook = {
  color: [0.025, 0.025, 0.028],
  metalness: 0,
  roughness: 0.4,
  envIntensity: 1,
};
const CLAMP_LOOK: SurfaceLook = {
  color: [0.7, 0.68, 0.64],
  metalness: 1,
  roughness: 0.3,
  envIntensity: 1,
};
const DISPLAY_IDLE = new Color(0.02, 0.05, 0.05);
const DISPLAY_LIT = new Color(0.35, 1.5, 1.25);
const DISPLAY_HALO = new Color(0.08, 0.4, 0.33);
const SHADOW = new Color(0, 0, 0);
const LIGHT = new Vector3(0.35, 0.75, 0.55).normalize();

export interface PlatingTone extends BathTone {
  liquid: Color;
  glow: Color;
}

export interface PlatingState {
  time: number;
  power: number;
  stream: number;
  bubbles: number;
  speed: number;
  plateGlow: number;
  viewHeight: number;
  clarity: number;
}

export interface PlatingBath {
  group: Group;
  prepare: (metal: Mesh | null, outline: readonly Vector3Type[]) => boolean;
  update: (state: PlatingState, camera: Camera, desktop: boolean) => void;
  dispose: () => void;
}

export interface Hanger {
  group: Group;
  place: (pin: Vector3Type, detach: number) => void;
  dispose: () => void;
}

interface Part {
  mesh: Object3D;
  dispose: () => void;
}

const boxPart = (
  material: SurfaceMaterial,
  size: readonly [number, number, number],
  at: readonly [number, number, number],
): Part => {
  const geometry = new BoxGeometry(size[0], size[1], size[2]);
  const mesh = new ThreeMesh(geometry, material.material);
  mesh.position.set(at[0], at[1], at[2]);
  return { mesh, dispose: () => geometry.dispose() };
};

const knobPart = (
  material: SurfaceMaterial,
  radius: number,
  length: number,
  at: readonly [number, number, number],
): Part => {
  const geometry = new CylinderGeometry(radius, radius, length, 24);
  const mesh = new ThreeMesh(geometry, material.material);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(at[0], at[1], at[2]);
  return { mesh, dispose: () => geometry.dispose() };
};

const cablePart = (material: SurfaceMaterial, points: readonly Vector3[]): Part => {
  const geometry = new TubeGeometry(new CatmullRomCurve3([...points]), 64, 1.5, 8, false);
  const mesh = new ThreeMesh(geometry, material.material);
  return { mesh, dispose: () => geometry.dispose() };
};

const glassPanes = (glass: GlassMaterial): Part => {
  const geometry = new PlaneGeometry(1, 1);
  const group = new Group();
  const width = TANK.right - TANK.left;
  const height = TANK.top - TANK.bottom;
  const centreX = (TANK.left + TANK.right) / 2;
  const centreY = (TANK.top + TANK.bottom) / 2;
  const panes: readonly {
    at: readonly [number, number, number];
    turn: readonly [number, number];
    size: readonly [number, number];
  }[] = [
    { at: [centreX, centreY, TANK.depth / 2], turn: [0, 0], size: [width, height] },
    { at: [centreX, centreY, -TANK.depth / 2], turn: [0, Math.PI], size: [width, height] },
    { at: [TANK.left, centreY, 0], turn: [0, -Math.PI / 2], size: [TANK.depth, height] },
    { at: [TANK.right, centreY, 0], turn: [0, Math.PI / 2], size: [TANK.depth, height] },
    { at: [centreX, TANK.bottom, 0], turn: [Math.PI / 2, 0], size: [width, TANK.depth] },
  ];
  for (const pane of panes) {
    const mesh = new ThreeMesh(geometry, glass.material);
    mesh.position.set(pane.at[0], pane.at[1], pane.at[2]);
    mesh.rotation.set(pane.turn[0], pane.turn[1], 0);
    mesh.scale.set(pane.size[0], pane.size[1], 1);
    mesh.renderOrder = 4;
    group.add(mesh);
  }
  return { mesh: group, dispose: () => geometry.dispose() };
};

const glowPart = (
  glow: GlowMaterial,
  size: readonly [number, number],
  at: readonly [number, number, number],
): Part => {
  const geometry = new PlaneGeometry(size[0], size[1]);
  const mesh = new ThreeMesh(geometry, glow.material);
  mesh.position.set(at[0], at[1], at[2]);
  mesh.renderOrder = 6;
  return { mesh, dispose: () => geometry.dispose() };
};

export const createPlatingBath = (
  shared: UberSharedUniforms,
  clip: Plane,
  pinMatrix: Matrix4,
  tone: PlatingTone,
): PlatingBath => {
  const group = new Group();
  group.name = 'plating-bath';
  const body = createSurfaceMaterial(shared, clip, BODY_LOOK);
  const panel = createSurfaceMaterial(shared, clip, PANEL_LOOK);
  const knob = createSurfaceMaterial(shared, clip, KNOB_LOOK);
  const red = createSurfaceMaterial(shared, clip, RED_LOOK);
  const black = createSurfaceMaterial(shared, clip, BLACK_LOOK);
  const clamp = createSurfaceMaterial(shared, clip, CLAMP_LOOK);
  const materials: readonly SurfaceMaterial[] = [body, panel, knob, red, black, clamp];
  const glass = createGlassMaterial();
  const liquid: LiquidMaterial = createLiquidMaterial(tone.liquid);
  liquid.uniforms.uHotColor.value.copy(tone.glow);
  liquid.uniforms.uLight.value.copy(LIGHT);
  glass.uniforms.uLight.value.copy(LIGHT);
  const display = createGlowMaterial('flat', DISPLAY_IDLE.clone());
  const bar = createGlowMaterial('band', DISPLAY_LIT.clone(), 0.05);
  const halo = createGlowMaterial('radial', DISPLAY_HALO.clone());
  const tankGlow = createGlowMaterial('radial', tone.glow.clone());
  const shadow = createShadeMaterial(SHADOW.clone());
  shadow.uniforms.uOpacity.value = 0.55;
  const parts: Part[] = [];
  const add = (part: Part): Object3D => {
    parts.push(part);
    group.add(part.mesh);
    return part.mesh;
  };
  const liquidGeometry = new BoxGeometry(
    TANK.right - TANK.left - 3,
    LIQUID_TOP - TANK.bottom - 1.5,
    TANK.depth - 3,
  );
  const liquidMesh = new ThreeMesh(liquidGeometry, liquid.material);
  liquidMesh.position.set((TANK.left + TANK.right) / 2, (LIQUID_TOP + TANK.bottom + 1.5) / 2, 0);
  liquidMesh.renderOrder = 3;
  group.add(liquidMesh);
  add(glassPanes(glass));
  const shadowMesh = add(glowPart(shadow, [520, 190], [-80, TANK.bottom - 0.6, -6]));
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.renderOrder = 1;
  const front = SUPPLY.z + SUPPLY.depth / 2;
  add(boxPart(body, [SUPPLY.width, SUPPLY.height, SUPPLY.depth], [SUPPLY.x, SUPPLY.y, SUPPLY.z]));
  add(boxPart(panel, [SUPPLY.width - 8, SUPPLY.height - 8, 1], [SUPPLY.x, SUPPLY.y, front + 0.4]));
  add(
    boxPart(
      body,
      [SUPPLY.width - 20, 4, 30],
      [SUPPLY.x, SUPPLY.y + SUPPLY.height / 2 + 2, SUPPLY.z],
    ),
  );
  const screenAt: [number, number, number] = [SUPPLY.x - 12, SUPPLY.y + 8, front + 1];
  add(glowPart(display, [40, 15], screenAt));
  const barMesh = add(glowPart(bar, [34, 2.6], [screenAt[0], screenAt[1], screenAt[2] + 0.2]));
  const haloMesh = add(glowPart(halo, [130, 90], [screenAt[0], screenAt[1], screenAt[2] + 0.3]));
  add(knobPart(knob, 5, 6, [SUPPLY.x + 22, SUPPLY.y + 8, front + 3]));
  add(knobPart(knob, 3.4, 5, [SUPPLY.x + 22, SUPPLY.y - 10, front + 2.5]));
  const redTerminal: [number, number, number] = [SUPPLY.x - 22, SUPPLY.y - 12, front + 3];
  const blackTerminal: [number, number, number] = [SUPPLY.x - 6, SUPPLY.y - 12, front + 3];
  add(knobPart(red, 2.8, 6, redTerminal));
  add(knobPart(black, 2.8, 6, blackTerminal));
  const anodeTop = new Vector3(ANODE.x, ANODE.y + ANODE.height / 2 + 2, 0);
  add(boxPart(clamp, [6, 8, 10], [anodeTop.x, anodeTop.y, anodeTop.z]));
  add(boxPart(clamp, [8, 8, 6], [RIM_CLAMP.x, RIM_CLAMP.y + 2, RIM_CLAMP.z]));
  add(
    cablePart(red, [
      new Vector3(redTerminal[0], redTerminal[1], redTerminal[2] + 3),
      new Vector3(redTerminal[0] + 6, redTerminal[1] - 6, redTerminal[2] + 22),
      new Vector3(-140, TANK.bottom + 2, 34),
      new Vector3(-122, 10, 20),
      new Vector3(anodeTop.x - 4, anodeTop.y + 16, 4),
      new Vector3(anodeTop.x, anodeTop.y + 4, 0),
    ]),
  );
  add(
    cablePart(black, [
      new Vector3(blackTerminal[0], blackTerminal[1], blackTerminal[2] + 3),
      new Vector3(blackTerminal[0] + 4, blackTerminal[1] - 8, blackTerminal[2] + 16),
      new Vector3(-150, TANK.bottom + 2, -30),
      new Vector3(-110, TANK.top + 30, -60),
      new Vector3(-40, TANK.top + 26, -56),
      new Vector3(RIM_CLAMP.x, RIM_CLAMP.y + 6, RIM_CLAMP.z - 2),
    ]),
  );
  const tankGlowMesh = add(glowPart(tankGlow, [260, 200], [-35, -10, -TANK.depth / 2 - 6]));
  tankGlowMesh.renderOrder = 2;
  const props: BathProps = createBathProps(shared, clip, tone);
  group.add(props.group);
  const frame: BathFrame = createBathFrame(pinMatrix, new Vector3(), new Vector3());
  const origin = new Vector3();
  const lit = new Color();

  return {
    group,
    prepare: props.prepare,
    update: (state, camera, desktop) => {
      group.updateMatrixWorld();
      origin.setFromMatrixPosition(group.matrixWorld);
      const power = Math.min(1, Math.max(0, state.power));
      const flicker = power > 0 && power < 1 ? 0.75 + 0.25 * Math.sin(state.time * 60) : 1;
      lit.copy(DISPLAY_IDLE).lerp(DISPLAY_LIT, power * flicker);
      display.uniforms.uColor.value.copy(lit).multiplyScalar(0.55);
      bar.uniforms.uOpacity.value = power;
      barMesh.scale.x = 0.25 + 0.75 * power;
      barMesh.position.x = screenAt[0] - 17 * 0.75 * (1 - power);
      halo.uniforms.uOpacity.value = power;
      haloMesh.visible = power > 0.002;
      tankGlow.uniforms.uOpacity.value = 0.5 * power;
      tankGlowMesh.visible = power > 0.002;
      liquid.uniforms.uTime.value = state.time;
      liquid.uniforms.uOpacity.value = state.clarity;
      liquid.uniforms.uGlow.value = power;
      liquid.uniforms.uHot.value.set(origin.x + ANODE.x, origin.y + ANODE.y, origin.z);
      glass.uniforms.uGlow.value.copy(tone.glow).multiplyScalar(0.12 * power);
      frame.time = state.time;
      frame.viewHeight = state.viewHeight;
      frame.plate.x = origin.x + ANODE.x;
      frame.plate.y = origin.y + ANODE.y;
      frame.plate.z = origin.z;
      frame.plate.width = ANODE.width;
      frame.plate.height = ANODE.height;
      frame.plate.yaw = ANODE.yaw;
      frame.plate.glow = state.plateGlow;
      frame.stream = state.stream;
      frame.speed = state.speed;
      frame.bubbles = state.bubbles;
      frame.centre.set(origin.x + ANODE.x + 6, origin.y + (TANK.bottom + LIQUID_TOP) / 2, origin.z);
      frame.spread.set(10, LIQUID_TOP - TANK.bottom - 6, ANODE.width);
      props.update(frame, camera, desktop);
    },
    dispose: () => {
      for (const part of parts) {
        part.dispose();
      }
      liquidGeometry.dispose();
      for (const material of materials) {
        material.material.dispose();
      }
      glass.material.dispose();
      liquid.material.dispose();
      display.material.dispose();
      bar.material.dispose();
      halo.material.dispose();
      tankGlow.material.dispose();
      shadow.material.dispose();
      props.dispose();
    },
  };
};

export const createHanger = (shared: UberSharedUniforms, clip: Plane): Hanger => {
  const group = new Group();
  group.name = 'plating-hanger';
  const steel = createSurfaceMaterial(shared, clip, SURFACES.needleSteel);
  const barGeometry = new CylinderGeometry(2.2, 2.2, TANK.depth + 22, 20);
  const wireGeometry = new CylinderGeometry(0.35, 0.35, 1, 6);
  const bar = new ThreeMesh(barGeometry, steel.material);
  bar.rotation.x = Math.PI / 2;
  const wire = new ThreeMesh(wireGeometry, steel.material);
  group.add(bar, wire);
  return {
    group,
    place: (pin, detach) => {
      const barY = pin.y + HANGER_BAR_Y + 2.2 + detach;
      bar.position.set(pin.x, barY, pin.z);
      const top = pin.y + PIN_TOP_Y + detach;
      wire.position.set(pin.x, (barY + top) / 2, pin.z);
      wire.scale.set(1, Math.max(barY - top, 0.1), 1);
    },
    dispose: () => {
      barGeometry.dispose();
      wireGeometry.dispose();
      steel.material.dispose();
    },
  };
};

export const COPPER_BATH: PlatingTone = {
  plate: { color: [0.8, 0.42, 0.3], metalness: 1, roughness: 0.5, envIntensity: 0.9, mottle: 0.12 },
  edge: new Color(1.5, 0.5, 0.16),
  inner: new Color(0.5, 0.15, 0.04),
  halo: new Color(0.26, 0.08, 0.025),
  stream: new Color(0.85, 0.41, 0.19),
  hot: new Color(1.6, 0.95, 0.55),
  liquid: new Color(0.06, 0.42, 0.5),
  glow: new Color(0.25, 0.9, 1),
};

export const NICKEL_BATH: PlatingTone = {
  plate: { color: [0.66, 0.62, 0.55], metalness: 1, roughness: 0.35, envIntensity: 1 },
  edge: new Color(0.9, 1.1, 0.9),
  inner: new Color(0.2, 0.3, 0.2),
  halo: new Color(0.08, 0.2, 0.1),
  stream: new Color(0.6, 0.95, 0.6),
  hot: new Color(1.2, 1.5, 1.2),
  liquid: new Color(0.12, 0.5, 0.18),
  glow: new Color(0.45, 1.2, 0.45),
};

export const GOLD_BATH: PlatingTone = {
  plate: { color: [0.55, 0.56, 0.58], metalness: 1, roughness: 0.3, envIntensity: 1 },
  edge: new Color(1.5, 1, 0.4),
  inner: new Color(0.4, 0.25, 0.05),
  halo: new Color(0.25, 0.15, 0.03),
  stream: new Color(1, 0.75, 0.3),
  hot: new Color(1.7, 1.3, 0.6),
  liquid: new Color(0.62, 0.32, 0.05),
  glow: new Color(1.2, 0.7, 0.2),
};
