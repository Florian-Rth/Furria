import type { WebGLRenderer } from 'three';
import { Scene } from 'three';
import { PIN_HERO_MODELS } from '../pin-assets';
import type { PinCopyLine, PinCounterId } from '../pin-content';
import { PIN_COPY } from '../pin-content';
import { counterTextOf } from '../pin-counter-text';
import { gateCounterTextOf } from '../pin-player-copy';
import { scrimLayoutOf, scrimOpacityOf } from '../pin-scrim';
import type { PinSection, PinSectionId } from '../pin-sections';
import { PIN_SECTIONS } from '../pin-sections';
import { pinAssets } from '../stage/asset-loader';
import { createPinRig } from '../stage/pin-rig';
import { createProgramCatalog } from '../stage/program-catalog';
import { createBackdrop } from './backdrop';
import { createCameraRig } from './camera-rig';
import { createDirector } from './director';
import type { DomWriter } from './dom-writer';
import { createDomWriter, PIN_GATE_COUNTER_KEY } from './dom-writer';
import { DEG } from './easing';
import type { PinEngineStore } from './engine-store';
import { createEngineStore } from './engine-store';
import type { ExploreRig, PinExploreView } from './explore-rig';
import type { FilmClock, FilmFrame, FilmProbe } from './film/film-clock';
import { createFilmClock } from './film/film-clock';
import { createFilmTrack } from './film/film-track';
import type { FrameTick } from './frame-loop';
import { createFrameLoop } from './frame-loop';
import { createGradeMix, mixGrade } from './grades';
import { createKeyAim } from './key-light';
import type { StageRect, Viewport } from './pose';
import { isDesktop } from './pose';
import { warmUpPrograms } from './program-warmup';
import { createQualityGovernor } from './quality-governor';
import type { PinRenderer } from './renderer';
import { basePixelRatio, createPinRenderer } from './renderer';
import type { ScreenFrame } from './screen-frame';
import { screenFrame } from './screen-frame';
import type { SceneKit } from './section-scene';
import { createStudio } from './studio';

export const REVEAL_SECONDS = 3.2;

const FLOOR_GAP = 0.04;
const PARTS_PRIORITY = 1;
const LOD_PRIORITY = 2;
const OPACITY_STEPS = 200;
const IDLE_FRAME_SECONDS = 1 / 30;
const PHONE_COPY_PAD = 40;
const DESKTOP_COPY_PAD = 80;
const DOCK_GAP = 8;
const INSET_EASE_SECONDS = 0.15;
const TOP_RESERVE = 56;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const PROGRAM_PROBE_FRAMES = 30;
const REDRAW_FRAMES = 45;
const CONTEXT_GRACE_MS = 4000;
const PAUSED_FRAMES = 2;
const END_RECT: StageRect = { x: 0, y: 0, width: 1, height: 0.38 };
const END_SHORT_SHARE = 0.3;
const STILLS_REST_SECONDS = 1;
const STILLS_NAP_MS = 500;
const RINGING_LADDER = 2;
const STILLS_NAP_CAP = 1;
const END_SHORT_HEIGHT = 700;
const END_SWAY = 25 * DEG;
const END_SWAY_SPEED = 0.45;
const END_EASE_SECONDS = 0.35;
const REVEAL_CAP = 10;

interface EndPin {
  position: [number, number, number];
  rotation: [number, number, number];
  spin: [number, number, number];
  scale: number;
}

type CounterLine = Extract<PinCopyLine, { kind: 'counter' }>;

declare global {
  interface Window {
    __pinFilm?: FilmProbe;
  }
}

const bottomInsetOf = (viewport: Viewport, dockHeight: number): number => {
  const pad = isDesktop(viewport) ? DESKTOP_COPY_PAD : PHONE_COPY_PAD;
  return Math.max(0, dockHeight + DOCK_GAP - pad) / Math.max(1, viewport.height);
};

const topInsetOf = (viewport: Viewport, topHeight: number): number =>
  (Math.max(topHeight, TOP_RESERVE) + DOCK_GAP) / Math.max(1, viewport.height);

const insetRect = (
  into: StageRect,
  rect: StageRect,
  frame: ScreenFrame,
  centre: number,
): StageRect => {
  const span = frame.bottom - frame.top;
  into.x = rect.x;
  into.width = rect.width;
  into.height = rect.height * span;
  const framedTop = frame.top + rect.y * span;
  into.y = framedTop + ((1 - into.height) / 2 - framedTop) * centre;
  return into;
};

const easeToward = (current: number, goal: number, dt: number): number =>
  current + (goal - current) * (1 - Math.exp(-dt / INSET_EASE_SECONDS));

const counterLinesOf = (): ReadonlyMap<PinCounterId, CounterLine> => {
  const lines = new Map<PinCounterId, CounterLine>();
  for (const beats of Object.values(PIN_COPY)) {
    for (const beat of beats) {
      for (const line of beat.lines) {
        if (line.kind === 'counter') {
          lines.set(line.id, line);
        }
      }
    }
  }
  return lines;
};

export type PinChromeEdge = 'top' | 'dock';

export interface PinFilmFacet {
  store: FilmClock['store'];
  act: FilmClock['act'];
  back: FilmClock['back'];
  pause: FilmClock['pause'];
  resume: FilmClock['resume'];
  jumpChapter: FilmClock['jumpChapter'];
  end: FilmClock['end'];
  restart: FilmClock['restart'];
  replayScene: FilmClock['replayScene'];
  startOver: FilmClock['startOver'];
  press: FilmClock['press'];
  gateFraction: FilmClock['gateFraction'];
  registerText: DomWriter['registerText'];
  openExplore: () => void;
  setChromeHeight: (edge: PinChromeEdge, pixels: number) => void;
  registerVar: DomWriter['registerVar'];
}

export interface PinEngine {
  store: PinEngineStore;
  film: PinFilmFacet;
  mount: (host: HTMLElement) => () => void;
  mountStills: () => () => void;
  registerRoot: DomWriter['registerRoot'];
  registerSection: (id: PinSectionId, element: HTMLElement) => () => void;
  registerText: DomWriter['registerText'];
  registerProgress: DomWriter['registerProgress'];
  registerLabel: DomWriter['registerLabel'];
  registerExploreSurface: (element: HTMLElement) => () => void;
  openExplore: () => void;
  closeExplore: () => void;
  turnExplore: (azimuthStep: number, elevationStep: number) => void;
  setExploreView: (view: PinExploreView) => void;
  setExploreSlider: (value: number) => void;
}

interface MediaFlag {
  matches: () => boolean;
  release: () => void;
}

const mediaFlagOf = (query: string): MediaFlag => {
  if (typeof window.matchMedia !== 'function') {
    return { matches: () => false, release: () => {} };
  }
  const list = window.matchMedia(query);
  let matches = list.matches;
  const onChange = (event: MediaQueryListEvent): void => {
    matches = event.matches;
  };
  list.addEventListener('change', onChange);
  return {
    matches: () => matches,
    release: () => list.removeEventListener('change', onChange),
  };
};

const IDLE_EXPLORE: ExploreRig = {
  active: () => false,
  synthetic: () => false,
  open: () => {},
  close: () => {},
  setView: () => {},
  setSlider: () => {},
  attachSurface: () => () => {},
  step: () => false,
  turn: () => {},
  labelFade: () => 1,
  sample: (real) => real,
  apply: (pose) => pose,
  moving: () => false,
  dispose: () => {},
};

export const createPinEngine = (): PinEngine => {
  const store = createEngineStore();
  const writer = createDomWriter();
  const track = createFilmTrack();
  const film = createFilmClock();
  const framedRect: StageRect = { x: 0, y: 0, width: 1, height: 1 };
  let dockHeight = 0;
  let dockShown = 0;
  let topHeight = 0;
  let stageTime = 0;
  let centred = 0;
  let endAmount = 0;
  let endTime = 0;
  let wakeLoop: () => void = () => {};
  let lastCounterValue = -1;
  const endRect: StageRect = { x: 0, y: 0, width: 1, height: 1 };
  const endPin: EndPin = { position: [0, 0, 0], rotation: [0, 0, 0], spin: [0, 0, 0], scale: 1 };
  const scene = new Scene();
  const rig = createPinRig();
  const studio = createStudio();
  const backdrop = createBackdrop();
  const cameraRig = createCameraRig();
  const gradeMix = createGradeMix();
  const reducedMotion = mediaFlagOf(REDUCED_MOTION_QUERY);
  const counterLines = counterLinesOf();
  const aimKey = createKeyAim();
  const catalog = createProgramCatalog(rig.shared, rig.clip);
  let warmRequested = false;
  let revealStart = Number.NaN;
  let clock = 0;
  let heroAttached = false;
  let released = false;
  let pendingRelease = 0;
  let onAttach: () => void = () => {};
  let pixelRatio = 1;
  let liveRenderer: WebGLRenderer | null = null;
  const restoreListeners = new Set<() => void>();
  let explore: ExploreRig = IDLE_EXPLORE;
  let exploreLoad: Promise<void> | null = null;
  const loadExplore = (): Promise<void> => {
    exploreLoad ??= import('./explore-rig')
      .then(({ createExploreRig }) => {
        if (released) {
          return;
        }
        explore = createExploreRig(PIN_SECTIONS, () => {
          writer.setRootData('pinExploreTouched', 'true');
        });
      })
      .catch((error: Error) => {
        exploreLoad = null;
        throw error;
      });
    return exploreLoad;
  };

  scene.add(backdrop.mesh, rig.root, studio.key, studio.rim);

  let labelFade = 1;

  const kitOf = (section: PinSection): SceneKit => ({
    section,
    rig,
    assets: pinAssets,
    scene,
    camera: cameraRig.camera,
    revealSeconds: () => (Number.isNaN(revealStart) ? -1 : clock - revealStart),
    exploring: () => explore.active(),
    reportStreak: (lit) => {
      film.setStreak(lit);
    },
    writeCounter: (id, value) => {
      const line = counterLines.get(id);
      if (line !== undefined) {
        writer.setText(id, counterTextOf(line, value));
      }
    },
    warmUp: () => {
      warmRequested = true;
    },
    pixelRatio: () => pixelRatio,
    renderer: () => liveRenderer,
    onRestore: (listener) => {
      restoreListeners.add(listener);
      return () => {
        restoreListeners.delete(listener);
      };
    },
    labelWidth: (id) => writer.labelWidth(id),
    placeLabel: (id, x, y, opacity, anchor) => {
      writer.setLabel(id, x, y, opacity * labelFade, anchor);
    },
  });

  let lastProgress: ReadonlyMap<PinSectionId, number> | null = null;

  const resumeSectionOf = (): PinSectionId | null => {
    if (lastProgress === null) {
      return null;
    }
    for (const section of PIN_SECTIONS) {
      const p = lastProgress.get(section.id) ?? -1;
      if (p >= 0 && p < 1) {
        return section.id;
      }
    }
    return null;
  };

  const fail = (): void => {
    store.update({ phase: 'failed', resumeAt: resumeSectionOf() });
  };

  const director = createDirector(PIN_SECTIONS, kitOf, fail);

  const releaseAll = (): void => {
    released = true;
    director.dispose();
    explore.dispose();
    restoreListeners.clear();
    catalog.dispose();
    rig.dispose();
    studio.dispose();
    backdrop.dispose();
    reducedMotion.release();
  };

  const writeScrim = (progress: ReadonlyMap<PinSectionId, number>): void => {
    const filmCopy = film.store.getSnapshot();
    const floor = filmCopy.card !== null ? 1 : 0;
    for (const section of PIN_SECTIONS) {
      const raw = progress.get(section.id) ?? -1;
      if (raw >= 0 && raw < 1) {
        writer.setRootData('pinScrim', scrimLayoutOf(section.id, section.copyLayout));
        writer.setRoot('--pin-scrim', Math.max(floor, scrimOpacityOf(section.id, raw)));
        return;
      }
    }
    writer.setRoot('--pin-scrim', floor);
  };

  const attachParts = (pinRenderer: PinRenderer, isMounted: () => boolean): void => {
    pinAssets
      .request('07', PARTS_PRIORITY)
      .then(async (gltf) => {
        if (rig.parts() !== null || !isMounted()) {
          return;
        }
        rig.attachParts(gltf.scene);
        onAttach();
        await warmUpPrograms(pinRenderer.renderer, scene, cameraRig.camera);
        onAttach();
      })
      .catch(fail);
    pinAssets.request('06-lod', LOD_PRIORITY).catch(() => {});
  };

  const prepareHero = async (pinRenderer: PinRenderer, isMounted: () => boolean): Promise<void> => {
    const [hero, hidden] = await Promise.all(PIN_HERO_MODELS.map((id) => pinAssets.request(id, 0)));
    if (!isMounted() || hero === undefined || hidden === undefined) {
      return;
    }
    if (!heroAttached) {
      rig.attachHero(hero.scene, hidden.scene);
      heroAttached = true;
      onAttach();
    }
    rig.syncMatrices();
    await catalog.ready;
    if (!isMounted()) {
      return;
    }
    scene.add(catalog.group);
    catalog.prepareTextures(pinRenderer.renderer);
    try {
      await warmUpPrograms(pinRenderer.renderer, scene, cameraRig.camera);
    } finally {
      catalog.group.removeFromParent();
    }
    if (!isMounted()) {
      return;
    }
    if (store.getSnapshot().phase === 'loading') {
      revealStart = clock;
      store.update({ phase: 'revealing' });
    }
    attachParts(pinRenderer, isMounted);
  };

  const mount = (host: HTMLElement): (() => void) => {
    window.clearTimeout(pendingRelease);
    if (released) {
      fail();
      return () => {};
    }
    let pinRenderer: PinRenderer;
    try {
      pinRenderer = createPinRenderer(host);
    } catch {
      fail();
      return () => {};
    }
    let mounted = true;
    const { renderer } = pinRenderer;
    liveRenderer = renderer;
    const canvas = renderer.domElement;
    scene.environment = studio.bake(renderer);
    const governor = createQualityGovernor(basePixelRatio());
    let resizePending = true;
    let lastOpacity = -1;
    let lastPhase = store.getSnapshot().phase;
    let warming = false;
    let probeFrame = 0;
    let redraw = REDRAW_FRAMES;
    let lastY = Number.NaN;
    let lastLive = false;
    let idleClock = 0;
    let rested = false;
    let restDt = 0;
    let contextLost = false;
    let graceTimer = 0;
    let pausedFrames = 0;
    let lastFilmMode = film.store.getSnapshot().mode;
    onAttach = () => {
      governor.reset();
      redraw = REDRAW_FRAMES;
    };
    cameraRig.snap();

    const giveUp = (): void => {
      if (!contextLost) {
        return;
      }
      if (document.hidden) {
        graceTimer = window.setTimeout(giveUp, CONTEXT_GRACE_MS);
        return;
      }
      fail();
    };
    const onContextLost = (event: Event): void => {
      event.preventDefault();
      contextLost = true;
      window.clearTimeout(graceTimer);
      graceTimer = window.setTimeout(giveUp, CONTEXT_GRACE_MS);
    };
    const onContextRestored = (): void => {
      window.clearTimeout(graceTimer);
      contextLost = false;
      scene.environment = studio.bake(renderer);
      catalog.prepareTextures(renderer);
      for (const listener of restoreListeners) {
        listener();
      }
      warmRequested = true;
      resizePending = true;
      cameraRig.snap();
      governor.reset();
      redraw = REDRAW_FRAMES;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    const hostObserver = new ResizeObserver(() => {
      resizePending = true;
      writer.resetLabelWidths();
      wakeLoop();
    });
    void document.fonts.ready.then(() => {
      writer.resetLabelWidths();
    });
    hostObserver.observe(host);

    const tick = ({ dt, time }: FrameTick): void => {
      clock = time;
      if (contextLost) {
        return;
      }
      const { phase } = store.getSnapshot();
      if (phase !== lastPhase) {
        lastPhase = phase;
        governor.reset();
      }
      if (Number.isNaN(revealStart) && phase === 'revealing') {
        revealStart = time;
      }
      if (resizePending) {
        resizePending = false;
        redraw = REDRAW_FRAMES;
        if (pinRenderer.resize()) {
          cameraRig.snap();
        }
      }
      const ambient = !reducedMotion.matches();
      const filmFrame = film.step(dt, lastLive, !ambient);
      if (
        rested &&
        phase === 'ready' &&
        filmFrame.idle &&
        !filmFrame.jumped &&
        !explore.active() &&
        restDt + dt < IDLE_FRAME_SECONDS - 0.001
      ) {
        restDt += dt;
        return;
      }
      const frameDt = dt + restDt;
      restDt = 0;
      const viewport = pinRenderer.viewport();
      if (explore.step(frameDt, ambient)) {
        director.settle();
        cameraRig.snap();
        redraw = REDRAW_FRAMES;
      }
      const filmState = film.store.getSnapshot();
      if (filmState.mode === 'ready' && lastFilmMode !== 'ready' && phase === 'ready') {
        revealStart = time;
        store.update({ phase: 'revealing' });
      }
      lastFilmMode = filmState.mode;
      const mood = filmFrame.mood;
      const frozen = filmState.mode === 'paused' && !explore.active();
      const stageDt = frozen ? 0 : frameDt;
      const ambientDt = stageDt * mood.ambient;
      writer.setRootData('pinFilm', filmState.mode);
      stageTime += ambientDt;
      const chromeless = filmState.chrome === 'breath' || explore.active();
      const opening = filmState.mode === 'ready' || filmState.section === 'opening';
      const topGoal = chromeless || opening ? 0 : topInsetOf(viewport, topHeight);
      const dockGoal = !chromeless && (filmState.chrome === 'stop' || opening) ? dockHeight : 0;
      const bottomGoal = dockGoal === 0 ? 0 : bottomInsetOf(viewport, dockGoal);
      const centreGoal = filmState.chrome === 'breath' && !explore.active() ? 1 : 0;
      const endGoal = filmState.mode === 'ended' && !explore.active() ? 1 : 0;
      if (filmFrame.jumped) {
        director.settle();
        cameraRig.snap();
        redraw = REDRAW_FRAMES;
        screenFrame.top = topGoal;
        screenFrame.bottom = 1 - bottomGoal;
        dockShown = dockGoal;
        centred = centreGoal;
        endAmount = endGoal;
      } else {
        screenFrame.top = easeToward(screenFrame.top, topGoal, frameDt);
        screenFrame.bottom = easeToward(screenFrame.bottom, 1 - bottomGoal, frameDt);
        dockShown = easeToward(dockShown, dockGoal, frameDt);
        centred = easeToward(centred, centreGoal, frameDt);
        endAmount += (endGoal - endAmount) * (1 - Math.exp(-frameDt / END_EASE_SECONDS));
      }
      writer.setRoot('--pin-dock-h', Math.round(dockShown));
      endTime = endAmount > 0.001 && ambient ? endTime + stageDt : 0;
      const real = track.sample(filmFrame.y, filmFrame.moving, viewport.height);
      lastProgress = real.progress;
      const synthetic = explore.synthetic();
      const sample = explore.sample(real, viewport);
      const output = director.update({
        sample,
        viewport,
        dt: ambientDt,
        time: stageTime,
        ambient,
      });
      lastLive = output.live;
      const pose = explore.apply(output.pose, viewport);
      const authoredRect = pose.rect;
      const authoredPin = pose.pin;
      endRect.x = authoredRect.x + (END_RECT.x - authoredRect.x) * endAmount;
      endRect.y = authoredRect.y + (END_RECT.y - authoredRect.y) * endAmount;
      endRect.width = authoredRect.width + (END_RECT.width - authoredRect.width) * endAmount;
      const endShare = viewport.height < END_SHORT_HEIGHT ? END_SHORT_SHARE : END_RECT.height;
      endRect.height = authoredRect.height + (endShare - authoredRect.height) * endAmount;
      pose.rect = insetRect(framedRect, endRect, screenFrame, centred);
      if (endTime > 0) {
        for (let axis = 0; axis < 3; axis += 1) {
          endPin.position[axis] = authoredPin.position[axis] ?? 0;
          endPin.rotation[axis] = authoredPin.rotation[axis] ?? 0;
          endPin.spin[axis] = authoredPin.spin[axis] ?? 0;
        }
        endPin.spin[1] += Math.sin(endTime * END_SWAY_SPEED) * END_SWAY * endAmount;
        endPin.scale = authoredPin.scale;
        pose.pin = endPin;
      }
      labelFade = Math.round(explore.labelFade() * OPACITY_STEPS) / OPACITY_STEPS;

      rig.apply(pose);
      rig.syncMatrices();
      rig.shared.uTime.value = stageTime;
      const exposure = filmFrame.exposure * mood.exposure;
      studio.key.intensity = pose.key * exposure;
      studio.rim.intensity = pose.rim;
      scene.environmentIntensity = pose.envIntensity * exposure;
      scene.environmentRotation.set(0, pose.envTurn, 0);
      const grade = mixGrade(pose.grade, gradeMix);
      backdrop.setGrade(grade);
      if (ambient) {
        backdrop.setTime(stageTime);
      }
      backdrop.setLight(pose.stageLight);
      backdrop.setWater(pose.shimmer, pose.murk, isDesktop(viewport));
      pixelRatio = renderer.getPixelRatio();
      rig.shared.uEnvTint.value.set(grade.envTint[0], grade.envTint[1], grade.envTint[2]);
      const cameraMoving = cameraRig.update(
        pose,
        rig.outline(),
        rig.localBox,
        viewport,
        stageDt,
        rig.root.matrixWorld,
      );
      pose.rect = authoredRect;
      pose.pin = authoredPin;
      aimKey(studio.key, pose, rig.root.matrixWorld, cameraRig.camera);
      director.updateScenes();
      backdrop.setFrame(
        cameraRig.stageCentre(),
        viewport.width / viewport.height,
        cameraRig.stageRadius(),
        cameraRig.stageBottom() - FLOOR_GAP,
      );
      const opacity = Math.round(pose.stageOpacity * OPACITY_STEPS) / OPACITY_STEPS;
      if (opacity !== lastOpacity) {
        lastOpacity = opacity;
        canvas.style.opacity = String(opacity);
      }

      if (!synthetic) {
        const gated = filmState.stopKind === 'gate';
        for (const [id, progress] of output.progress) {
          writer.setSection(
            id,
            film.mood().lift(id, progress, gated, frameDt),
            (output.presences.get(id) ?? 0) > 0,
          );
        }
      }
      if (explore.active()) {
        writer.setRoot('--pin-scrim', 0);
      } else {
        writeScrim(sample.progress);
      }
      if (import.meta.env.DEV) {
        probeFrame = (probeFrame + 1) % PROGRAM_PROBE_FRAMES;
        if (probeFrame === 0) {
          writer.setRootData('pinPrograms', String(renderer.info.programs?.length ?? 0));
        }
      }
      writer.setRoot('--pin-load', pinAssets.progressOf(PIN_HERO_MODELS));
      writeFilmVars(filmFrame);
      const revealed = Number.isNaN(revealStart) ? 0 : time - revealStart;
      writer.setRoot('--pin-reveal', Math.min(revealed, REVEAL_CAP));
      if (phase === 'revealing' && revealed >= REVEAL_SECONDS) {
        store.update({ phase: 'ready' });
        void loadExplore().catch(() => {});
      }

      if (warmRequested && !warming && phase !== 'loading') {
        warmRequested = false;
        warming = true;
        warmUpPrograms(renderer, scene, cameraRig.camera)
          .catch(fail)
          .finally(() => {
            warming = false;
            governor.reset();
          });
      }
      if (phase === 'ready') {
        const nextRatio = governor.sample(dt);
        if (nextRatio !== null) {
          pinRenderer.setPixelRatio(nextRatio);
          redraw = REDRAW_FRAMES;
        }
      }
      const movedNow = real.y !== lastY;
      lastY = real.y;
      const busy =
        phase !== 'ready' ||
        output.live ||
        movedNow ||
        real.moving ||
        cameraMoving ||
        warming ||
        explore.moving() ||
        Math.abs(screenFrame.top - topGoal) > 0.001 ||
        Math.abs(screenFrame.bottom - (1 - bottomGoal)) > 0.001 ||
        Math.abs(centred - centreGoal) > 0.001 ||
        !filmFrame.idle;
      if (busy || ambient) {
        redraw = REDRAW_FRAMES;
      }
      rested = !busy;
      idleClock = busy ? IDLE_FRAME_SECONDS : idleClock + frameDt;
      if (frozen && !resizePending) {
        pausedFrames += 1;
        redraw = Math.max(redraw, 1);
        idleClock = IDLE_FRAME_SECONDS;
      } else {
        pausedFrames = 0;
      }
      if (redraw > 0 && idleClock >= IDLE_FRAME_SECONDS - 0.001) {
        idleClock = 0;
        redraw -= 1;
        renderer.render(scene, cameraRig.camera);
      }
      if (pausedFrames >= PAUSED_FRAMES) {
        pausedFrames = 0;
        loop.hold();
      }
    };

    const loop = createFrameLoop(tick, fail);
    wakeLoop = loop.wake;
    loop.start();
    if (import.meta.env.DEV) {
      window.__pinFilm = film.probe ?? undefined;
    }
    prepareHero(pinRenderer, () => mounted).catch(fail);

    return () => {
      mounted = false;
      if (import.meta.env.DEV && window.__pinFilm === film.probe) {
        delete window.__pinFilm;
      }
      loop.stop();
      wakeLoop = () => {};
      hostObserver.disconnect();
      window.clearTimeout(graceTimer);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      scene.environment = null;
      studio.release();
      pinRenderer.dispose();
      onAttach = () => {};
      liveRenderer = null;
      pendingRelease = window.setTimeout(releaseAll, 0);
    };
  };

  const mountStills = (): (() => void) => {
    film.setExplorable(false);
    film.setPlainGates(true);
    let revealClock = 0;
    let lastMode = film.store.getSnapshot().mode;
    let pausedFrames = 0;
    let restingFor = 0;
    let napWoke = false;
    let lastTickAt = 0;
    let napTimer = 0;
    const tick = ({ dt }: FrameTick): void => {
      const tickAt = performance.now();
      const napped = napWoke ? Math.min(STILLS_NAP_CAP, (tickAt - lastTickAt) / 1000) : dt;
      napWoke = false;
      lastTickAt = tickAt;
      const filmFrame = film.step(napped, false, reducedMotion.matches());
      const filmState = film.store.getSnapshot();
      if (filmState.mode === 'ready' && lastMode !== 'ready') {
        revealClock = 0;
      }
      lastMode = filmState.mode;
      revealClock += dt;
      writer.setRootData('pinFilm', filmState.mode);
      const stillsDock =
        filmState.chrome === 'stop' ||
        filmState.mode === 'ready' ||
        filmState.section === 'opening';
      writer.setRoot('--pin-dock-h', stillsDock ? dockHeight : 0);
      const sample = track.sample(filmFrame.y, filmFrame.moving, window.innerHeight);
      const gated = filmState.stopKind === 'gate';
      for (const section of PIN_SECTIONS) {
        const progress = sample.progress.get(section.id) ?? -1;
        writer.setSection(
          section.id,
          film.mood().lift(section.id, progress, gated, dt),
          progress >= 0 && progress < 1,
        );
      }
      writeScrim(sample.progress);
      writeFilmVars(filmFrame);
      writer.setRoot('--pin-reveal', Math.min(revealClock, REVEAL_CAP));
      pausedFrames = filmState.mode === 'paused' ? pausedFrames + 1 : 0;
      if (pausedFrames >= PAUSED_FRAMES) {
        pausedFrames = 0;
        loop.hold();
        return;
      }
      const ringing = filmState.stopKind === 'gate' && filmState.ladder >= RINGING_LADDER;
      const resting =
        filmFrame.idle &&
        filmFrame.veil === 0 &&
        !ringing &&
        (filmState.mode === 'stopped' || filmState.mode === 'ended');
      restingFor = resting ? restingFor + dt : 0;
      if (restingFor >= STILLS_REST_SECONDS) {
        loop.hold();
        window.clearTimeout(napTimer);
        napTimer = window.setTimeout(() => {
          napWoke = true;
          loop.wake();
        }, STILLS_NAP_MS);
      }
    };
    const loop = createFrameLoop(tick, () => {});
    wakeLoop = loop.wake;
    loop.start();
    if (import.meta.env.DEV) {
      window.__pinFilm = film.probe ?? undefined;
    }
    return () => {
      loop.stop();
      window.clearTimeout(napTimer);
      wakeLoop = () => {};
      if (import.meta.env.DEV && window.__pinFilm === film.probe) {
        delete window.__pinFilm;
      }
    };
  };

  const writeFilmVars = (filmFrame: FilmFrame): void => {
    writer.setVar('--pin-shot-p', filmFrame.shotP);
    writer.setVar('--pin-chapter-p', filmFrame.chapterP);
    writer.setVar('--pin-veil', filmFrame.veil);
    writer.setVar('--pin-gate-p', filmFrame.gateP);
    writer.setVar('--pin-auto', filmFrame.auto);
    writer.setVar('--pin-gate-dim', filmFrame.gateDim);
    if (filmFrame.counter !== null && filmFrame.counterValue !== lastCounterValue) {
      if (
        writer.setText(
          PIN_GATE_COUNTER_KEY,
          gateCounterTextOf(filmFrame.counter, filmFrame.counterValue),
        )
      ) {
        lastCounterValue = filmFrame.counterValue;
      }
    }
    if (filmFrame.counter === null) {
      lastCounterValue = -1;
    }
  };

  const awake = (command: () => void) => (): void => {
    command();
    wakeLoop();
  };

  const openExplore = (): void => {
    const snapshot = store.getSnapshot();
    if (snapshot.phase !== 'ready' || snapshot.exploring) {
      return;
    }
    if (explore === IDLE_EXPLORE) {
      void loadExplore()
        .then(openExplore)
        .catch(() => {});
      return;
    }
    explore.open();
    store.update({ exploring: true });
    wakeLoop();
  };

  return {
    store,
    mountStills,
    film: {
      store: film.store,
      act: awake(film.act),
      back: awake(film.back),
      pause: awake(film.pause),
      resume: awake(film.resume),
      jumpChapter: (chapter) => {
        film.jumpChapter(chapter);
        wakeLoop();
      },
      end: awake(film.end),
      restart: awake(film.restart),
      replayScene: awake(film.replayScene),
      startOver: awake(film.startOver),
      press: (down, source) => {
        film.press(down, source);
        wakeLoop();
      },
      gateFraction: film.gateFraction,
      registerText: (key, element) => {
        lastCounterValue = -1;
        return writer.registerText(key, element);
      },
      openExplore,
      setChromeHeight: (edge, pixels) => {
        if (edge === 'top') {
          topHeight = pixels;
          writer.setRoot('--pin-top-h', pixels);
          return;
        }
        dockHeight = pixels;
      },
      registerVar: writer.registerVar,
    },
    mount,
    registerRoot: writer.registerRoot,
    registerSection: writer.registerSection,
    registerText: writer.registerText,
    registerProgress: writer.registerProgress,
    registerLabel: writer.registerLabel,
    registerExploreSurface: (element) => explore.attachSurface(element),
    openExplore,
    closeExplore: () => {
      if (!store.getSnapshot().exploring) {
        return;
      }
      explore.close();
      store.update({ exploring: false });
      wakeLoop();
    },
    turnExplore: (azimuthStep, elevationStep) => {
      explore.turn(azimuthStep, elevationStep);
    },
    setExploreView: (view) => {
      explore.setView(view);
    },
    setExploreSlider: (value) => {
      explore.setSlider(value);
    },
  };
};
