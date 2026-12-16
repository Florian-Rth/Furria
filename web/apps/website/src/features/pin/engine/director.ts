import type { PinModelId } from '../pin-assets';
import type { PinSection, PinSectionId } from '../pin-sections';
import type { SceneChunkId } from '../scenes/scene-chunks';
import { SCENE_CHUNK_LOADERS, SECTION_CHUNKS, SECTION_MODELS } from '../scenes/scene-chunks';
import { PinAssetError, pinAssets } from '../stage/asset-loader';
import { clamp01 } from './easing';
import type { IdleHandle } from './idle';
import { onIdle } from './idle';
import type { StagePose, Viewport, WeightedPose } from './pose';
import { composePose, createPoseBlender, heroPose } from './pose';
import type { ScrollSample } from './scroll-track';
import type { SceneEdge, SceneFactory, SceneFrame, SceneKit, SectionScene } from './section-scene';
import { BLEND_EDGES } from './section-scene';
import type { PlayState } from './timed-play';
import { createPlayState } from './timed-play';

const PRESENCE_RAMP = 0.15;
const LOOK_BEHIND = 1;
const LOOK_AHEAD = 2;
const MODEL_PRIORITY_BASE = 3;
const FOCUS_PRIORITY = 0.5;

export interface DirectorFrame {
  sample: ScrollSample;
  viewport: Viewport;
  dt: number;
  time: number;
  ambient: boolean;
}

export interface DirectorOutput {
  pose: StagePose;
  live: boolean;
  presences: ReadonlyMap<PinSectionId, number>;
  progress: ReadonlyMap<PinSectionId, number>;
}

export interface Director {
  update: (frame: DirectorFrame) => DirectorOutput;
  updateScenes: () => void;
  settle: () => void;
  dispose: () => void;
}

interface SectionState {
  section: PinSection;
  scene: SectionScene | null;
  broken: boolean;
  queued: boolean;
  plays: PlayState[];
  lockedPresence: number;
  wasLive: boolean;
  entered: boolean;
  present: boolean;
  frame: SceneFrame;
  composed: StagePose | null;
  weighted: WeightedPose;
}

export const presenceOf = (progress: number, blendIn: boolean, blendOut: boolean): number => {
  if (progress < 0) {
    return blendIn && progress >= -PRESENCE_RAMP ? (progress + PRESENCE_RAMP) / PRESENCE_RAMP : 0;
  }
  if (progress >= 1) {
    return blendOut && progress <= 1 + PRESENCE_RAMP ? 1 - (progress - 1) / PRESENCE_RAMP : 0;
  }
  return 1;
};

export const createDirector = (
  sections: readonly PinSection[],
  kitOf: (section: PinSection) => SceneKit,
  onFatal: (error: Error) => void,
): Director => {
  const states = new Map<PinSectionId, SectionState>(
    sections.map((section): [PinSectionId, SectionState] => [
      section.id,
      {
        section,
        scene: null,
        broken: false,
        queued: false,
        plays: [],
        lockedPresence: 0,
        wasLive: false,
        entered: false,
        present: false,
        frame: {
          progress: 0,
          presence: 0,
          dt: 0,
          time: 0,
          ambient: true,
          scrolled: 0,
          anchored: 0,
          viewport: { width: 1, height: 1 },
          active: false,
        },
        composed: null,
        weighted: {
          pose: heroPose(section.copyLayout, section.grade, { width: 1, height: 1 }),
          weight: 0,
        },
      },
    ]),
  );
  const ordered = sections.flatMap((section) => {
    const state = states.get(section.id);
    return state === undefined ? [] : [state];
  });
  const blender = createPoseBlender();
  const weighted: WeightedPose[] = [];
  const chunks = new Map<SceneChunkId, Promise<void>>();
  const presences = new Map<PinSectionId, number>();
  const progress = new Map<PinSectionId, number>();
  let lastPose: StagePose | null = null;
  let disposed = false;
  let focusedIndex = -1;

  const pendingBuilds: { state: SectionState; factory: SceneFactory }[] = [];
  let idle: IdleHandle | null = null;

  const breakScene = (state: SectionState, error: Error | null): void => {
    if (error instanceof PinAssetError) {
      onFatal(error);
    }
    const { scene } = state;
    state.scene = null;
    state.broken = true;
    state.plays = [];
    if (scene !== null) {
      try {
        scene.dispose();
      } catch (disposeError) {
        if (disposeError instanceof PinAssetError) {
          onFatal(disposeError);
        }
      }
    }
  };

  const guarded = (state: SectionState, run: (scene: SectionScene) => void): void => {
    const { scene } = state;
    if (scene === null) {
      return;
    }
    try {
      run(scene);
    } catch (error) {
      breakScene(state, error instanceof Error ? error : null);
    }
  };

  const buildNext = (): void => {
    idle = null;
    const next = pendingBuilds.shift();
    if (next === undefined || disposed) {
      return;
    }
    const { state, factory } = next;
    try {
      const kit = kitOf(state.section);
      const scene = factory(kit);
      state.scene = scene;
      state.plays = (scene.plays ?? []).map(createPlayState);
      scene.requires.forEach((id, order) => {
        kit.assets.request(id, MODEL_PRIORITY_BASE + order).catch(() => {});
      });
    } catch (error) {
      breakScene(state, error instanceof Error ? error : null);
    }
    if (pendingBuilds.length > 0) {
      idle = onIdle(buildNext);
    }
  };

  const queueBuild = (state: SectionState, factory: SceneFactory): void => {
    if (state.queued || state.scene !== null || state.broken) {
      return;
    }
    state.queued = true;
    pendingBuilds.push({ state, factory });
    idle ??= onIdle(buildNext);
  };

  const ensureChunk = (chunkId: SceneChunkId): void => {
    if (chunks.has(chunkId)) {
      return;
    }
    const pending = SCENE_CHUNK_LOADERS[chunkId]()
      .then((factories) => {
        if (disposed) {
          return;
        }
        for (const state of ordered) {
          const factory = factories[state.section.id];
          if (factory !== undefined) {
            queueBuild(state, factory);
          }
        }
      })
      .catch(() => {
        chunks.delete(chunkId);
      });
    chunks.set(chunkId, pending);
  };

  const edgeOf = (index: number, side: 'in' | 'out'): SceneEdge => {
    const state = ordered[index];
    if (state === undefined) {
      return 'cut';
    }
    return (state.scene?.edges ?? BLEND_EDGES)[side];
  };

  const nearest = new Map<PinModelId, number>();

  const prioritiseModels = (current: number, first: number, last: number): void => {
    if (current === focusedIndex) {
      return;
    }
    focusedIndex = current;
    nearest.clear();
    for (let index = first; index <= last; index += 1) {
      const section = sections[index];
      if (section === undefined) {
        continue;
      }
      const distance = Math.abs(index - current);
      SECTION_MODELS[section.id].forEach((id, order) => {
        const priority =
          (distance === 0 ? FOCUS_PRIORITY : MODEL_PRIORITY_BASE + distance) + order / 10;
        nearest.set(id, Math.min(nearest.get(id) ?? Number.POSITIVE_INFINITY, priority));
      });
    }
    for (const [id, priority] of nearest) {
      pinAssets.prioritise(id, priority);
    }
  };

  const lookAhead = (current: number): void => {
    const first = Math.max(0, current - LOOK_BEHIND);
    const last = Math.min(sections.length - 1, current + LOOK_AHEAD);
    for (let index = first; index <= last; index += 1) {
      const section = sections[index];
      if (section !== undefined) {
        ensureChunk(SECTION_CHUNKS[section.id]);
      }
    }
    prioritiseModels(current, first, last);
  };

  return {
    update: (frame) => {
      weighted.length = 0;
      let live = false;
      let currentIndex = 0;
      let strongest = -1;

      ordered.forEach((state, index) => {
        const { section } = state;
        const raw = frame.sample.progress.get(section.id) ?? -1;
        const clamped = clamp01(raw);
        const blendIn = edgeOf(index, 'in') === 'blend' && edgeOf(index - 1, 'out') === 'blend';
        const blendOut = edgeOf(index, 'out') === 'blend' && edgeOf(index + 1, 'in') === 'blend';
        let presence = presenceOf(raw, blendIn, blendOut);
        for (const play of state.plays) {
          play.advance(clamped, frame.dt);
        }
        const playLive = state.plays.some((play) => play.live);
        if (playLive && !state.wasLive) {
          state.lockedPresence = presence;
        }
        state.wasLive = playLive;
        if (playLive) {
          presence = Math.max(presence, state.lockedPresence);
          live = true;
        }
        presences.set(section.id, presence);
        progress.set(section.id, clamped);
        if (presence > strongest) {
          strongest = presence;
          currentIndex = index;
        }
        const present = presence > 0;
        state.present = present;
        if (state.scene !== null && present !== state.entered) {
          guarded(state, (scene) => (present ? scene.enter() : scene.exit()));
          state.entered = present;
        }
        if (!present) {
          return;
        }
        const sceneFrame = state.frame;
        sceneFrame.progress = clamped;
        sceneFrame.presence = presence;
        sceneFrame.dt = frame.dt;
        sceneFrame.time = frame.time;
        sceneFrame.ambient = frame.ambient;
        sceneFrame.scrolled = frame.sample.scrolled.get(section.id) ?? 0;
        sceneFrame.anchored = frame.sample.anchored.get(section.id) ?? 0;
        sceneFrame.viewport = frame.viewport;
        sceneFrame.active = raw >= 0 && raw < 1;
        const base = heroPose(section.copyLayout, section.grade, frame.viewport);
        state.weighted.pose = base;
        guarded(state, (scene) => {
          state.composed ??= { ...base };
          state.weighted.pose = composePose(state.composed, base, scene.pose(sceneFrame));
        });
        state.weighted.weight = presence;
        weighted.push(state.weighted);
      });

      lookAhead(currentIndex);
      const blended = blender.blend(weighted);
      const fallbackSection = sections[0];
      const pose =
        blended ??
        lastPose ??
        heroPose(fallbackSection?.copyLayout ?? 'split', 'neutral', frame.viewport);
      lastPose = pose;
      return { pose, live, presences, progress };
    },
    updateScenes: () => {
      for (const state of ordered) {
        if (state.present) {
          guarded(state, (scene) => scene.update(state.frame));
        }
      }
    },
    settle: () => {
      for (const state of ordered) {
        for (const play of state.plays) {
          play.reset();
        }
        state.lockedPresence = 0;
        state.wasLive = false;
      }
    },
    dispose: () => {
      disposed = true;
      idle?.cancel();
      idle = null;
      pendingBuilds.length = 0;
      for (const state of states.values()) {
        guarded(state, (scene) => scene.dispose());
        state.scene = null;
      }
    },
  };
};
