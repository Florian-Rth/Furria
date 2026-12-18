import type { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import type { PinModelId } from '../pin-assets';
import type { PinCounterId, PinPartLabelId } from '../pin-content';
import type { PinSection, PinSectionId } from '../pin-sections';
import type { AssetLoader } from '../stage/asset-loader';
import type { PinRig } from '../stage/pin-rig';
import type { LabelAnchor } from './dom-writer';
import type { StagePose, Viewport } from './pose';
import type { TimedPlay } from './timed-play';

export interface SceneFrame {
  progress: number;
  presence: number;
  dt: number;
  time: number;
  ambient: boolean;
  scrolled: number;
  anchored: number;
  viewport: Viewport;
  active: boolean;
}

export type SceneEdge = 'cut' | 'blend';

export interface SceneEdges {
  in: SceneEdge;
  out: SceneEdge;
}

export const BLEND_EDGES: SceneEdges = { in: 'blend', out: 'blend' };

export const CUT_EDGES: SceneEdges = { in: 'cut', out: 'cut' };

export interface SectionScene {
  id: PinSectionId;
  edges?: SceneEdges;
  requires: readonly PinModelId[];
  enter: () => void;
  pose: (frame: SceneFrame) => Partial<StagePose>;
  update: (frame: SceneFrame) => void;
  exit: () => void;
  dispose: () => void;
  plays?: readonly TimedPlay[];
}

export interface SceneKit {
  section: PinSection;
  rig: PinRig;
  assets: AssetLoader;
  scene: Scene;
  camera: PerspectiveCamera;
  revealSeconds: () => number;
  exploring: () => boolean;
  writeCounter: (id: PinCounterId, value: number) => void;
  reportStreak: (lit: boolean) => void;
  warmUp: () => void;
  pixelRatio: () => number;
  renderer: () => WebGLRenderer | null;
  onRestore: (listener: () => void) => () => void;
  labelWidth: (id: PinPartLabelId) => number;
  placeLabel: (
    id: PinPartLabelId,
    x: number,
    y: number,
    opacity: number,
    anchor: LabelAnchor,
  ) => void;
}

export type SceneFactory = (kit: SceneKit) => SectionScene;

export type SceneFactories = Partial<Record<PinSectionId, SceneFactory>>;
