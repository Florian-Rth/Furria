import type { WebGLRenderer } from 'three';
import { Scene } from 'three';
import { PIN_HERO_MODELS } from '../pin-assets';
import { clockTextOf } from '../pin-clock-text';
import type { PinCopyLine, PinCounterId } from '../pin-content';
import { PIN_COPY } from '../pin-content';
import { counterTextOf } from '../pin-counter-text';
import { railProgressOf } from '../pin-rail';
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
import { createDomWriter } from './dom-writer';
import { lerp, progressIn } from './easing';
import type { PinEngineStore } from './engine-store';
import { createEngineStore } from './engine-store';
import type { PinExploreView } from './explore-rig';
import { createExploreRig } from './explore-rig';
import type { FrameTick } from './frame-loop';
import { createFrameLoop } from './frame-loop';
import { createGradeMix, mixGrade } from './grades';
import { createKeyAim } from './key-light';
import { isDesktop } from './pose';
import { warmUpPrograms } from './program-warmup';
import { createQualityGovernor } from './quality-governor';
import type { PinRenderer } from './renderer';
import { basePixelRatio, createPinRenderer } from './renderer';
import { createScrollTrack } from './scroll-track';
import type { SceneKit } from './section-scene';
import { createStudio } from './studio';

export const REVEAL_SECONDS = 3.2;

const FLOOR_GAP = 0.04;
const PARTS_PRIORITY = 1;
const LOD_PRIORITY = 2;
const OPACITY_STEPS = 200;
const SPECS_SCREENS_CAP = 3;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const TRUE_SIZE_QUERY = '(pointer: coarse) and (max-width: 599px)';
const PROGRAM_PROBE_FRAMES = 30;
const REDRAW_FRAMES = 45;
const CONTEXT_GRACE_MS = 4000;

type CounterLine = Extract<PinCopyLine, { kind: 'counter' }>;

type ClockLine = Extract<PinCopyLine, { kind: 'clock' }>;

interface SectionClock {
  section: PinSectionId;
  line: ClockLine;
  shown: number;
}

const clockLinesOf = (): SectionClock[] =>
  PIN_SECTIONS.flatMap((section) =>
    PIN_COPY[section.id].flatMap((beat) =>
      beat.lines.flatMap((line) =>
        line.kind === 'clock' ? [{ section: section.id, line, shown: Number.NaN }] : [],
      ),
    ),
  );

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

export interface PinEngine {
  store: PinEngineStore;
  mount: (host: HTMLElement) => () => void;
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

export const createPinEngine = (): PinEngine => {
  const store = createEngineStore();
  const writer = createDomWriter();
  const track = createScrollTrack();
  const scene = new Scene();
  const rig = createPinRig();
  const studio = createStudio();
  const backdrop = createBackdrop();
  const cameraRig = createCameraRig();
  const gradeMix = createGradeMix();
  const reducedMotion = mediaFlagOf(REDUCED_MOTION_QUERY);
  const trueSize = mediaFlagOf(TRUE_SIZE_QUERY);
  const counterLines = counterLinesOf();
  const clockLines = clockLinesOf();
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
  let savedScrollY = 0;
  const restoreListeners = new Set<() => void>();
  const explore = createExploreRig(PIN_SECTIONS, () => {
    writer.setRootData('pinExploreTouched', 'true');
  });

  scene.add(backdrop.mesh, rig.root, studio.key, studio.rim);

  let labelFade = 1;

  const kitOf = (section: PinSection): SceneKit => ({
    section,
    rig,
    assets: pinAssets,
    scene,
    camera: cameraRig.camera,
    revealSeconds: () => (Number.isNaN(revealStart) ? -1 : clock - revealStart),
    trueScaleBeat: trueSize.matches,
    exploring: () => explore.active(),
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

  const writeClocks = (
    progress: ReadonlyMap<PinSectionId, number>,
    presences: ReadonlyMap<PinSectionId, number>,
  ): void => {
    for (const clockLine of clockLines) {
      const { section, line } = clockLine;
      if ((presences.get(section) ?? 0) <= 0 && !Number.isNaN(clockLine.shown)) {
        continue;
      }
      const p = progress.get(section) ?? 0;
      const seconds = Math.round(
        lerp(line.fromSeconds, line.toSeconds, progressIn(p, line.scrub[0], line.scrub[1])),
      );
      if (seconds === clockLine.shown) {
        continue;
      }
      clockLine.shown = writer.setText(line.id, clockTextOf(seconds)) ? seconds : Number.NaN;
    }
  };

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
    trueSize.release();
  };

  const writeScrim = (progress: ReadonlyMap<PinSectionId, number>): void => {
    for (const section of PIN_SECTIONS) {
      const raw = progress.get(section.id) ?? -1;
      if (raw >= 0 && raw < 1) {
        writer.setRootData('pinScrim', scrimLayoutOf(section.id, section.copyLayout));
        writer.setRoot('--pin-scrim', scrimOpacityOf(section.id, raw));
        return;
      }
    }
    writer.setRoot('--pin-scrim', 0);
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
    let contextLost = false;
    let graceTimer = 0;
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
      const viewport = pinRenderer.viewport();
      const ambient = !reducedMotion.matches();
      if (explore.step(dt, ambient)) {
        director.settle();
        cameraRig.snap();
        redraw = REDRAW_FRAMES;
      }
      const real = track.sample(dt, ambient);
      lastProgress = real.progress;
      const synthetic = explore.synthetic();
      const sample = explore.sample(real, viewport);
      const output = director.update({ sample, viewport, dt, time, ambient });
      const pose = explore.apply(output.pose, viewport);
      labelFade = Math.round(explore.labelFade() * OPACITY_STEPS) / OPACITY_STEPS;

      rig.apply(pose);
      rig.syncMatrices();
      rig.shared.uTime.value = time;
      studio.key.intensity = pose.key;
      studio.rim.intensity = pose.rim;
      scene.environmentIntensity = pose.envIntensity;
      scene.environmentRotation.set(0, pose.envTurn, 0);
      const grade = mixGrade(pose.grade, gradeMix);
      backdrop.setGrade(grade);
      if (ambient) {
        backdrop.setTime(time);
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
        dt,
        rig.root.matrixWorld,
      );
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
        for (const [id, progress] of output.progress) {
          writer.setSection(id, progress, (output.presences.get(id) ?? 0) > 0);
        }
        writeClocks(output.progress, output.presences);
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
      writer.setRoot('--pin-page-p', railProgressOf(real.progress));
      writer.setRoot(
        '--pin-specs-screens',
        Math.max(
          -1,
          Math.min(SPECS_SCREENS_CAP, (real.scrolled.get('specs') ?? -1) / viewport.height),
        ),
      );
      const revealed = Number.isNaN(revealStart) ? 0 : time - revealStart;
      writer.setRoot('--pin-reveal', Math.min(revealed, 10));
      if (phase === 'revealing' && revealed >= REVEAL_SECONDS) {
        store.update({ phase: 'ready' });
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
      const scrolledNow = real.y !== lastY;
      lastY = real.y;
      if (
        phase !== 'ready' ||
        ambient ||
        output.live ||
        scrolledNow ||
        !real.settled ||
        cameraMoving ||
        warming ||
        explore.moving()
      ) {
        redraw = REDRAW_FRAMES;
      }
      if (redraw > 0) {
        redraw -= 1;
        renderer.render(scene, cameraRig.camera);
      }
    };

    const loop = createFrameLoop(tick, fail);
    track.start();
    loop.start();
    prepareHero(pinRenderer, () => mounted).catch(fail);

    return () => {
      mounted = false;
      loop.stop();
      track.stop();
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

  return {
    store,
    mount,
    registerRoot: writer.registerRoot,
    registerSection: (id, element) => {
      const untrack = track.register(id, element);
      const unwrite = writer.registerSection(id, element);
      return () => {
        untrack();
        unwrite();
      };
    },
    registerText: (key, element) => {
      for (const clockLine of clockLines) {
        clockLine.shown = Number.NaN;
      }
      return writer.registerText(key, element);
    },
    registerProgress: writer.registerProgress,
    registerLabel: writer.registerLabel,
    registerExploreSurface: explore.attachSurface,
    openExplore: () => {
      const snapshot = store.getSnapshot();
      if (snapshot.phase !== 'ready' || snapshot.exploring) {
        return;
      }
      if (!explore.active()) {
        savedScrollY = window.scrollY;
      }
      explore.open();
      store.update({ exploring: true });
    },
    closeExplore: () => {
      if (!store.getSnapshot().exploring) {
        return;
      }
      explore.close();
      store.update({ exploring: false });
      window.scrollTo(0, savedScrollY);
    },
    turnExplore: explore.turn,
    setExploreView: explore.setView,
    setExploreSlider: explore.setSlider,
  };
};
