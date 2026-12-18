import type { Object3D, Texture, WebGLCubeRenderTarget, WebGLRenderer } from 'three';
import {
  BackSide,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
} from 'three';
import { smoothstep } from './easing';

interface LightformerCard {
  width: number;
  height: number;
  position: readonly [number, number, number];
  color: readonly [number, number, number];
  strength: number;
}

const CARDS: readonly LightformerCard[] = [
  { width: 8, height: 1.4, position: [0, 6, 2], color: [1, 1, 1], strength: 7 },
  { width: 6, height: 0.5, position: [0, 3, 6], color: [1, 0.98, 0.94], strength: 6 },
  { width: 6, height: 3, position: [0, 3.6, 6.5], color: [1, 0.97, 0.92], strength: 0.8 },
  { width: 5, height: 0.45, position: [-2.5, 4.5, 4], color: [1, 0.96, 0.9], strength: 4 },
  { width: 1.2, height: 7, position: [-6, 0.5, -1.5], color: [1, 0.96, 0.9], strength: 3.5 },
  { width: 1.2, height: 7, position: [6, 1, -3], color: [0.92, 0.96, 1], strength: 2.5 },
  { width: 0.5, height: 6, position: [4.5, -0.5, 4.5], color: [1, 0.94, 0.86], strength: 2.2 },
  { width: 12, height: 12, position: [0, -7, 0], color: [1, 1, 1], strength: 0.12 },
];

const DOME_RADIUS = 40;
const DOME_FLOOR = 0.05;
const DOME_FRONT = 0.3;
const DOME_TOP = 0.12;
const DOME_TINT: readonly [number, number, number] = [1, 0.78, 0.5];
const PMREM_BLUR = 0.04;

export const STUDIO_KEY_NAME = 'studio-key';
export const STUDIO_RIM_NAME = 'studio-rim';

export interface Studio {
  envScene: Scene;
  key: DirectionalLight;
  rim: DirectionalLight;
  bake: (renderer: WebGLRenderer) => Texture;
  release: () => void;
  dispose: () => void;
}

const cardOf = (card: LightformerCard): Mesh => {
  const material = new MeshBasicMaterial({
    color: new Color(
      card.color[0] * card.strength,
      card.color[1] * card.strength,
      card.color[2] * card.strength,
    ),
    toneMapped: false,
  });
  const mesh = new Mesh(new PlaneGeometry(card.width, card.height), material);
  mesh.position.set(card.position[0], card.position[1], card.position[2]);
  mesh.lookAt(0, 0, 0);
  return mesh;
};

const domeLevelOf = (x: number, y: number, z: number): number => {
  const length = Math.hypot(x, y, z) || 1;
  const front = smoothstep(-0.35, 0.95, z / length);
  const top = smoothstep(-0.2, 0.9, y / length);
  const floor = 1 - smoothstep(-0.9, -0.4, y / length);
  return (DOME_FLOOR + DOME_FRONT * front + DOME_TOP * top) * (1 - 0.6 * floor);
};

const domeOf = (): Mesh => {
  const geometry = new SphereGeometry(DOME_RADIUS, 48, 24);
  const positions = geometry.getAttribute('position');
  const colors: number[] = [];
  for (let index = 0; index < positions.count; index += 1) {
    const level = domeLevelOf(positions.getX(index), positions.getY(index), positions.getZ(index));
    colors.push(DOME_TINT[0] * level, DOME_TINT[1] * level, DOME_TINT[2] * level);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const material = new MeshBasicMaterial({ vertexColors: true, side: BackSide, toneMapped: false });
  return new Mesh(geometry, material);
};

const disposeMesh = (node: Object3D): void => {
  if (node instanceof Mesh) {
    node.geometry.dispose();
    if (node.material instanceof MeshBasicMaterial) {
      node.material.dispose();
    }
  }
};

export const createStudio = (): Studio => {
  const envScene = new Scene();
  envScene.background = new Color(0, 0, 0);
  envScene.add(domeOf());
  for (const card of CARDS) {
    envScene.add(cardOf(card));
  }
  const key = new DirectionalLight(0xffffff, 1.2);
  key.position.set(-60, 80, 100);
  key.name = STUDIO_KEY_NAME;
  const rim = new DirectionalLight(new Color(1, 0.86, 0.62), 1.6);
  rim.position.set(80, 40, -90);
  rim.name = STUDIO_RIM_NAME;
  let target: WebGLCubeRenderTarget | null = null;
  const bakeScene = (renderer: WebGLRenderer): WebGLCubeRenderTarget => {
    const generator = new PMREMGenerator(renderer);
    const next = generator.fromScene(envScene, PMREM_BLUR, 0.1, 100, { size: 256 });
    generator.dispose();
    return next;
  };

  const release = (): void => {
    target?.dispose();
    target = null;
  };

  return {
    envScene,
    key,
    rim,
    bake: (renderer) => {
      const next = bakeScene(renderer);
      target?.dispose();
      target = next;
      return next.texture;
    },
    release,
    dispose: () => {
      release();
      envScene.traverse(disposeMesh);
    },
  };
};
