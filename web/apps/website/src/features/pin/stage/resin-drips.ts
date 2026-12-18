import type { Plane } from 'three';
import {
  Color,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  Mesh as ThreeMesh,
  Vector3,
} from 'three';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';
import { PLATE_COLUMNS, PLATE_ROWS, slotOffset } from './print-plate';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import type { SurfaceLook } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

const GROW_SHARE = 0.64;
const FALL_SPEED = 380;
const DROP_RADIUS = 0.95;
const STRETCH = 1.9;
const RIPPLE_SIZE = 16;
const RIPPLE_COLUMNS: ReadonlySet<number> = new Set([2, 3, 4]);
const DROP_LOOK: SurfaceLook = {
  color: [0.06, 0.062, 0.07],
  metalness: 0,
  roughness: 0.03,
  envIntensity: 1.6,
};
const DROP_RIM = new Color(1, 0.9, 0.78);
const RIPPLE_LIGHT = new Color(0.9, 0.82, 0.72);

export interface DripFrame {
  time: number;
  amount: number;
  pinY: number;
  surfaceY: number;
}

export interface ResinDrips {
  group: Group;
  setTips: (tips: readonly Vector3[]) => void;
  update: (frame: DripFrame) => void;
  dispose: () => void;
}

interface Lane {
  tip: Vector3;
  period: number;
  phase: number;
  ripple: { mesh: ThreeMesh; glow: GlowMaterial } | null;
}

const hashOf = (seed: number): number => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

export const createResinDrips = (shared: UberSharedUniforms, clip: Plane): ResinDrips => {
  const group = new Group();
  group.name = 'resin-drips';
  group.visible = false;
  const drop: SurfaceMaterial = createSurfaceMaterial(shared, clip, DROP_LOOK);
  drop.material.clippingPlanes = [];
  drop.uniforms.uRimColor.value.copy(DROP_RIM);
  drop.uniforms.uRimAmount.value = 0.9;
  const dropGeometry = new IcosahedronGeometry(1, 1);
  const rippleGeometry = new PlaneGeometry(1, 1);
  rippleGeometry.rotateX(-Math.PI / 2);
  let drops: InstancedMesh | null = null;
  let lanes: Lane[] = [];
  const offset = new Vector3();
  const place = new Vector3();
  const size = new Vector3();
  const matrix = new Matrix4();
  const still = new Quaternion();

  const laneOf = (tip: Vector3, column: number, row: number, index: number): Lane => {
    const seed = index * 3.7 + column * 1.3 + row * 5.1;
    const rippled = row === 0 && RIPPLE_COLUMNS.has(column);
    const glow = rippled ? createGlowMaterial('ring', RIPPLE_LIGHT.clone(), 0.05) : null;
    const ripple =
      glow === null ? null : { mesh: new ThreeMesh(rippleGeometry, glow.material), glow };
    if (ripple !== null) {
      ripple.mesh.renderOrder = 4;
      group.add(ripple.mesh);
    }
    return {
      tip: slotOffset(column, row, offset).clone().add(tip),
      period: 1.7 + 1.3 * hashOf(seed),
      phase: hashOf(seed + 9.2),
      ripple,
    };
  };

  return {
    group,
    setTips: (tips) => {
      if (drops !== null) {
        return;
      }
      for (let row = 0; row < PLATE_ROWS; row += 1) {
        for (let column = 0; column < PLATE_COLUMNS; column += 1) {
          tips.forEach((tip, index) => {
            lanes.push(laneOf(tip, column, row, index));
          });
        }
      }
      drops = new InstancedMesh(dropGeometry, drop.material, lanes.length);
      drops.frustumCulled = false;
      drops.renderOrder = 3;
      group.add(drops);
    },
    update: (frame) => {
      group.visible = frame.amount > 0.002 && drops !== null;
      if (drops === null || !group.visible) {
        return;
      }
      lanes.forEach((lane, index) => {
        const cycle = (frame.time / lane.period + lane.phase) % 1;
        const tipY = lane.tip.y + frame.pinY;
        const drop = DROP_RADIUS * frame.amount;
        let radius = 0;
        let stretch = 1;
        let y = tipY;
        let rippleAge = -1;
        let rippleLife = 1;
        if (cycle < GROW_SHARE) {
          const grow = cycle / GROW_SHARE;
          radius = drop * grow ** 0.6;
          stretch = 1 + (STRETCH - 1) * grow * grow;
          y = tipY - radius * stretch * 0.85;
        } else {
          const falling = (cycle - GROW_SHARE) * lane.period;
          const start = tipY - drop * STRETCH * 0.85;
          const landing = Math.sqrt((2 * Math.max(0, start - frame.surfaceY)) / FALL_SPEED);
          radius = falling < landing ? drop : 0;
          stretch = STRETCH - (STRETCH - 1.3) * Math.min(1, falling / 0.12);
          y = start - 0.5 * FALL_SPEED * falling * falling;
          rippleAge = falling - landing;
          rippleLife = (1 - GROW_SHARE) * lane.period - landing;
        }
        place.set(lane.tip.x, y, lane.tip.z);
        size.set(radius, radius * stretch, radius);
        matrix.compose(place, still, size);
        drops?.setMatrixAt(index, matrix);
        if (lane.ripple !== null) {
          const live = rippleAge >= 0 && rippleLife > 0;
          const age = live ? Math.min(1, rippleAge / rippleLife) : 1;
          lane.ripple.mesh.visible = live && age < 1;
          lane.ripple.mesh.position.set(lane.tip.x, frame.surfaceY + 0.1, lane.tip.z);
          lane.ripple.mesh.scale.setScalar(2 + RIPPLE_SIZE * Math.sqrt(age));
          lane.ripple.glow.uniforms.uOpacity.value = 0.55 * frame.amount * (1 - age) ** 2;
        }
      });
      drops.count = lanes.length;
      drops.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      drops?.dispose();
      dropGeometry.dispose();
      rippleGeometry.dispose();
      drop.material.dispose();
      for (const lane of lanes) {
        lane.ripple?.glow.material.dispose();
      }
      lanes = [];
    },
  };
};
