import type { Object3D, Scene } from 'three';
import { DirectionalLight } from 'three';
import { DEG } from '../../engine/easing';
import { HERO_ROTATION } from '../../engine/pose';
import type { SceneKit } from '../../engine/section-scene';
import { STUDIO_KEY_NAME, STUDIO_RIM_NAME } from '../../engine/studio';
import type { Galaxy } from '../../stage/galaxy';
import { createGalaxy } from '../../stage/galaxy';
import { SURFACES } from '../../stage/surfaces';
import { resetEffects } from '../../stage/uber-chunk';

export const GALAXY_FAR_ELEVATION = 30 * DEG;
export const GALAXY_FAR_AZIMUTH = 12 * DEG;
export const GALAXY_SWITCH_OUT = 0.53;

const HERO_ENV_TURN = 0.4;
const HERO_KEY = 1.2;
const HERO_RIM = 1.6;

const galaxies = new WeakMap<Scene, Galaxy>();

export const galaxyOf = (kit: SceneKit): Galaxy => {
  const known = galaxies.get(kit.scene);
  if (known !== undefined) {
    return known;
  }
  const galaxy = createGalaxy();
  kit.scene.add(galaxy.mesh);
  galaxies.set(kit.scene, galaxy);
  kit.onRestore(() => galaxy.release());
  return galaxy;
};

export const disposeGalaxy = (kit: SceneKit): void => {
  const galaxy = galaxies.get(kit.scene);
  if (galaxy === undefined) {
    return;
  }
  galaxies.delete(kit.scene);
  galaxy.mesh.removeFromParent();
  galaxy.dispose();
};

const setLight = (scene: Scene, name: string, intensity: number): void => {
  const light = scene.getObjectByName(name);
  if (light instanceof DirectionalLight) {
    light.intensity = intensity;
  }
};

export const captureGalaxy = (kit: SceneKit): boolean => {
  const renderer = kit.renderer();
  const metal = kit.rig.metal();
  if (renderer === null || metal === null || kit.rig.pockets().length === 0) {
    return false;
  }
  const galaxy = galaxyOf(kit);
  const { rig, scene } = kit;
  const shown = new Map<Object3D, boolean>();
  for (const child of rig.root.children) {
    shown.set(child, child.visible);
    child.visible = child === metal.parent || child === rig.enamelGroup;
  }
  const metalShown = metal.visible;
  metal.visible = true;
  const environmentIntensity = scene.environmentIntensity;
  const environmentTurn = scene.environmentRotation.y;
  scene.environmentIntensity = 1;
  scene.environmentRotation.y = HERO_ENV_TURN;
  setLight(scene, STUDIO_KEY_NAME, HERO_KEY);
  setLight(scene, STUDIO_RIM_NAME, HERO_RIM);
  rig.surface.setLook(SURFACES.goldHero, SURFACES.goldHero, 0);
  resetEffects(rig.surface.uniforms);
  rig.enamelGroup.position.set(0, 0, 0);
  rig.enamelGroup.quaternion.identity();
  for (const pocket of rig.pockets()) {
    resetEffects(pocket.enamel.uniforms);
    pocket.enamel.material.opacity = 1;
    pocket.wrapper.position.copy(pocket.home);
    pocket.wrapper.quaternion.identity();
    pocket.wrapper.visible = true;
  }
  galaxy.capture(renderer, scene, rig.root, {
    rotation: HERO_ROTATION,
    azimuth: GALAXY_FAR_AZIMUTH * GALAXY_SWITCH_OUT,
    elevation: GALAXY_FAR_ELEVATION * GALAXY_SWITCH_OUT,
  });
  metal.visible = metalShown;
  for (const [child, visible] of shown) {
    child.visible = visible;
  }
  scene.environmentIntensity = environmentIntensity;
  scene.environmentRotation.y = environmentTurn;
  return true;
};
