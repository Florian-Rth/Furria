import type { Plane } from 'three';
import { Group, LatheGeometry, Mesh, SphereGeometry, Vector2 } from 'three';
import type { EnamelMaterial } from './enamel';
import { createEnamelMaterial } from './enamel';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export interface Needle {
  group: Group;
  tip: Group;
  setDrop: (white: boolean, size: number) => void;
  dispose: () => void;
}

const SHAFT_RADIUS = 0.21;
const SHAFT_LENGTH = 60;
const TAPER = 2.4;
const DROP_RADIUS = 0.5;
const RED_FILL_ORDER = 2;
const STEEL_RIM = 0.9;
const WHITE_FILL_ORDER = 1;

const profileOf = (): Vector2[] => {
  const points: Vector2[] = [new Vector2(0, 0)];
  for (let step = 1; step <= 12; step += 1) {
    const t = step / 12;
    points.push(new Vector2(SHAFT_RADIUS * Math.sqrt(t) * (0.15 + 0.85 * t), TAPER * t));
  }
  points.push(new Vector2(SHAFT_RADIUS, SHAFT_LENGTH));
  points.push(new Vector2(0, SHAFT_LENGTH));
  return points;
};

export const createNeedle = (shared: UberSharedUniforms, clip: Plane): Needle => {
  const group = new Group();
  group.name = 'needle';
  const tip = new Group();
  group.add(tip);
  const shaftGeometry = new LatheGeometry(profileOf(), 20);
  const steel: SurfaceMaterial = createSurfaceMaterial(shared, clip, SURFACES.needleSteel);
  steel.uniforms.uRimAmount.value = STEEL_RIM;
  steel.uniforms.uRimColor.value.setRGB(0.9, 0.92, 1);
  const shaft = new Mesh(shaftGeometry, steel.material);
  tip.add(shaft);
  const dropGeometry = new SphereGeometry(DROP_RADIUS, 20, 14);
  const red: EnamelMaterial = createEnamelMaterial(shared, clip, RED_FILL_ORDER);
  const white: EnamelMaterial = createEnamelMaterial(shared, clip, WHITE_FILL_ORDER);
  const drop = new Mesh(dropGeometry, red.material);
  drop.position.set(0, DROP_RADIUS * 0.55, 0);
  tip.add(drop);

  return {
    group,
    tip,
    setDrop: (isWhite, size) => {
      drop.material = isWhite ? white.material : red.material;
      drop.visible = size > 0.02;
      drop.scale.set(size, size * 0.9, size);
      drop.position.y = DROP_RADIUS * 0.55 * size;
    },
    dispose: () => {
      shaftGeometry.dispose();
      dropGeometry.dispose();
      steel.material.dispose();
      red.material.dispose();
      white.material.dispose();
    },
  };
};
