import type { PinActionId, PinGateCounter, PinGateKind } from '../../film/film-types';
import { PIN_CHAPTERS } from '../../pin-chapters';
import type { FilmChapterScript, FilmShot } from './film-dwell';
import type { FilmGate, GateOutcome, PinPressSource } from './film-gate';
import type { FilmMood, FilmMoodFrame } from './film-mood';
import type {
  PinFilmChrome,
  PinFilmMode,
  PinFilmSnapshot,
  PinFilmStore,
  PinGateLadder,
  PinHelperId,
} from './film-store';
import { createFilmStore, INITIAL_FILM_SNAPSHOT } from './film-store';
import { filmYOf } from './film-track';

export interface FilmFrame {
  y: number;
  moving: boolean;
  jumped: boolean;
  veil: number;
  shotP: number;
  chapterP: number;
  idle: boolean;
  exposure: number;
  gateP: number;
  auto: number;
  gateDim: number;
  counter: PinGateCounter | null;
  counterValue: number;
  mood: FilmMoodFrame;
}

export interface FilmProbeState {
  mode: PinFilmMode;
  chapter: number;
  shotId: string | null;
  t: number;
  duration: number;
  y: number;
  steps: number;
  p: number;
  gate: PinGateKind | null;
  gateFraction: number;
  ladder: PinGateLadder;
  helper: PinHelperId | null;
}

export interface FilmProbe {
  audit: () => Promise<string[]>;
  setRate: (rate: number) => void;
  jumpTo: (shotId: string, seconds: number) => Promise<boolean>;
  state: () => FilmProbeState;
  snapshot: () => PinFilmSnapshot;
}

export interface FilmClock {
  store: PinFilmStore;
  step: (dt: number, live: boolean, still: boolean) => FilmFrame;
  act: () => void;
  back: () => void;
  pause: () => void;
  resume: () => void;
  jumpChapter: (chapter: number) => void;
  end: () => void;
  restart: () => void;
  replayScene: () => void;
  startOver: () => void;
  setExplorable: (explorable: boolean) => void;
  press: (down: boolean, source: PinPressSource) => void;
  gateFraction: () => number;
  setPlainGates: (plain: boolean) => void;
  setStreak: (lit: boolean) => void;
  mood: () => FilmMood;
  probe: FilmProbe | null;
}

type SeekLanding = 'play' | 'end' | 'ready';

interface SeekTarget {
  chapter: number;
  index: number | 'last-sequence' | 'last-shot';
  shotId?: string;
  landing?: SeekLanding;
}

const DIP_OUT_SECONDS = 0.3;
const DIP_IN_SECONDS = 0.45;
const INPUT_BLOCK_MS = 800;
const GATE_BLOCK_MS = 300;
const GATE_BACK_SECONDS = 4;
const BACK_REPEAT_MS = 2000;
const AT_START_SECONDS = 1;
const IDLE_HELPER_SECONDS = 12;
const FAST_FORWARD = 4;
const BEAT_AFTER = 0.001;
const BEAT_TOO_CLOSE = 0.3;
const CAMERA_MIN_SECONDS = 1.5;
const SHOT_BACK_SECONDS = 1.5;
const LOAD_RETRY_MS = 1000;
const LOAD_GIVE_UP = 3;
const READY_SECTION = 'opening';
const READY_PROGRESS = 0.35;
const STOP_P_STEPS = 1000;
const GATE_DIM_EXPOSURE = 0.6;
const GATE_KEY_STRIDE = 1000;
const LAST_CHAPTER = PIN_CHAPTERS.length - 1;

const IDLE_GATE: FilmGate = {
  enter: () => {},
  clear: () => {},
  active: () => false,
  step: () => 'wait',
  act: () => 'wait',
  press: () => {},
  release: () => {},
  progress: () => 0,
  fraction: () => 0,
  auto: () => 0,
  dim: () => 0,
  busy: () => false,
  live: () => true,
  kind: () => null,
  ladder: () => 0,
  helper: () => 'gate-hint',
  holding: () => false,
  demo: () => 0,
  counter: () => null,
  counterValue: () => -1,
  counting: () => false,
};

const IDLE_MOOD_FRAME: FilmMoodFrame = { exposure: 1, ambient: 1 };

const IDLE_MOOD: FilmMood = {
  step: () => IDLE_MOOD_FRAME,
  lift: (_section, p) => p,
};

const FIRST_GATED_CHAPTER = 1;
const GOLD_SHOT = 'metall.gold';
const GOLD_HUSH_LIMIT = 4;

const progressOf = (shot: FilmShot, t: number): number =>
  shot.from +
  (shot.to - shot.from) *
    shot.curve(Math.min(1, Math.max(0, shot.motionOf(t) / Math.max(shot.motion, 0.001))));

export const createFilmClock = (): FilmClock => {
  const store = createFilmStore();
  const scripts: (FilmChapterScript | null)[] = PIN_CHAPTERS.map(() => null);
  const loading = new Map<number, Promise<void>>();
  const loadFailures = new Map<number, { count: number; retryAt: number }>();
  const draft: PinFilmSnapshot = { ...INITIAL_FILM_SNAPSHOT };
  const frame: FilmFrame = {
    y: filmYOf(READY_SECTION, READY_PROGRESS),
    moving: false,
    jumped: false,
    veil: 0,
    shotP: 0,
    chapterP: 0,
    idle: true,
    exposure: 1,
    gateP: 0,
    auto: 0,
    gateDim: 0,
    counter: null,
    counterValue: -1,
    mood: IDLE_MOOD_FRAME,
  };
  let gate: FilmGate = IDLE_GATE;
  let mood: FilmMood = IDLE_MOOD;
  let streakLit = false;
  let gateLoad: Promise<void> | null = null;
  let compilerLoad: Promise<typeof import('./film-dwell')> | null = null;
  let openGate = -1;
  let plainGates = false;
  let mode: PinFilmMode = 'ready';
  let resumeMode: PinFilmMode = 'playing';
  let chapter = 0;
  let index = 0;
  let t = 0;
  let fastForwardTo = -1;
  let fastForwardRate = FAST_FORWARD;
  let veilPhase: 'none' | 'out' | 'in' = 'none';
  let target: SeekTarget | null = null;
  let elapsed = 0;
  let stopSince = 0;
  let blockedUntil = 0;
  let lastBackAt = Number.NEGATIVE_INFINITY;
  let rate = 1;
  let steps = 0;
  let seen = 0;
  let pendingPause = false;
  let explorable = true;

  const loadGate = (): Promise<void> => {
    gateLoad ??= Promise.all([import('./film-gate'), import('./film-mood')])
      .then(([{ createFilmGate }, { createFilmMood }]) => {
        gate = createFilmGate();
        mood = createFilmMood();
      })
      .catch((error: Error) => {
        gateLoad = null;
        throw error;
      });
    return gateLoad;
  };

  const loadCompiler = (): Promise<typeof import('./film-dwell')> => {
    compilerLoad ??= import('./film-dwell').catch((error: Error) => {
      compilerLoad = null;
      throw error;
    });
    return compilerLoad;
  };

  const ensure = (at: number): Promise<void> => {
    const chapterEntry = PIN_CHAPTERS[at];
    if (chapterEntry === undefined || scripts[at] !== null) {
      return Promise.resolve();
    }
    const pending = loading.get(at);
    if (pending !== undefined) {
      return pending;
    }
    const failed = loadFailures.get(at);
    if (failed !== undefined && performance.now() < failed.retryAt) {
      return Promise.resolve();
    }
    const next = Promise.all([
      chapterEntry.load(),
      loadCompiler(),
      at >= FIRST_GATED_CHAPTER ? loadGate() : Promise.resolve(),
    ])
      .then(([shots, { compileChapter }]) => {
        const script = compileChapter(at, shots);
        scripts[at] = script;
        loadFailures.delete(at);
      })
      .catch((error: Error) => {
        const count = (loadFailures.get(at)?.count ?? 0) + 1;
        loadFailures.set(at, {
          count,
          retryAt: performance.now() + LOAD_RETRY_MS * 2 ** (count - 1),
        });
        if (import.meta.env.DEV) {
          console.warn(`pin film: chapter ${at} failed to load`, error);
        }
      })
      .finally(() => {
        loading.delete(at);
      });
    loading.set(at, next);
    return next;
  };

  const now = (): number => performance.now();

  const block = (): void => {
    blockedUntil = now() + INPUT_BLOCK_MS;
  };

  const blocked = (): boolean => now() < blockedUntil;

  const shotOf = (): FilmShot | undefined => scripts[chapter]?.shots[index];

  const gateKey = (): number => chapter * GATE_KEY_STRIDE + index;

  const closedGate = (shot: FilmShot): boolean =>
    shot.kind === 'gate' && shot.gate !== undefined && openGate !== gateKey();

  const gating = (): boolean => mode === 'stopped' && gate.active();

  const restingAtGate = (): boolean =>
    gate.active() && (mode === 'stopped' || (mode === 'paused' && resumeMode === 'stopped'));

  const enterGate = (shot: FilmShot): void => {
    if (shot.gate === undefined) {
      return;
    }
    gate.enter(shot.gate, shot.from, shot.to, plainGates);
    t = 0;
    fastForwardTo = -1;
    frame.y = filmYOf(shot.section, gate.progress());
    stopSince = elapsed;
    setMode('stopped');
    blockedUntil = now() + GATE_BLOCK_MS;
  };

  const openShot = (shot: FilmShot, outcome: GateOutcome): void => {
    openGate = gateKey();
    gate.clear();
    if (outcome === 'done') {
      t = shot.duration;
      frame.y = shot.toY;
    } else {
      t = 0;
      frame.y = shot.fromY;
    }
    setMode('playing');
  };

  const closeGates = (): void => {
    openGate = -1;
    gate.clear();
  };

  const waitingChapter = (): number | null => {
    if (mode === 'seeking' && target !== null && scripts[target.chapter] === null) {
      return target.chapter;
    }
    if (mode === 'playing' && scripts[chapter] === null) {
      return chapter;
    }
    return null;
  };

  const offline = (): boolean => {
    const waiting = waitingChapter();
    return waiting !== null && (loadFailures.get(waiting)?.count ?? 0) >= LOAD_GIVE_UP;
  };

  const retryLoad = (): void => {
    const waiting = waitingChapter();
    if (waiting === null) {
      return;
    }
    loadFailures.delete(waiting);
    block();
    void ensure(waiting);
  };

  const setMode = (next: PinFilmMode): void => {
    if (next !== mode) {
      mode = next;
      block();
    }
  };

  const markSeen = (at: number): void => {
    const next = seen | (1 << at);
    seen = next;
  };

  const seek = (next: SeekTarget): void => {
    target = next;
    fastForwardTo = -1;
    veilPhase = 'out';
    setMode('seeking');
  };

  const sequenceStartOf = (at: number, position: number): number => {
    const shots = scripts[at]?.shots ?? [];
    let start = position;
    while (start > 0 && shots[start]?.sequenceStart !== true) {
      start -= 1;
    }
    return start;
  };

  const resolveIndex = (next: SeekTarget, script: FilmChapterScript): number => {
    if (next.shotId !== undefined) {
      return Math.max(
        0,
        script.shots.findIndex((shot) => shot.id === next.shotId),
      );
    }
    if (next.index === 'last-sequence') {
      return sequenceStartOf(next.chapter, script.shots.length - 1);
    }
    return next.index === 'last-shot' ? script.shots.length - 1 : next.index;
  };

  const shotBefore = (from: SeekTarget): SeekTarget => {
    const script = scripts[from.chapter];
    const position = script === null || script === undefined ? 0 : resolveIndex(from, script);
    if (position > 0) {
      return { chapter: from.chapter, index: position - 1 };
    }
    if (from.chapter > 0) {
      return { chapter: from.chapter - 1, index: 'last-shot' };
    }
    return { chapter: 0, index: 0 };
  };

  const leadInOf = (at: number, position: number): SeekTarget => {
    const shots = scripts[at]?.shots ?? [];
    if (position <= 0) {
      return shotBefore({ chapter: at, index: position });
    }
    let start = position - 1;
    let seconds = shots[start]?.duration ?? GATE_BACK_SECONDS;
    while (seconds < GATE_BACK_SECONDS && start > 0) {
      start -= 1;
      seconds += shots[start]?.duration ?? GATE_BACK_SECONDS;
    }
    return { chapter: at, index: start };
  };

  const tryJump = (): void => {
    if (target === null) {
      return;
    }
    if (PIN_CHAPTERS[target.chapter] === undefined) {
      target = { chapter: 0, index: 0 };
    }
    const script = scripts[target.chapter];
    if (script === null || script === undefined) {
      void ensure(target.chapter);
      return;
    }
    const landing = target.landing ?? 'play';
    closeGates();
    chapter = target.chapter;
    index = resolveIndex(target, script);
    t = 0;
    target = null;
    frame.jumped = true;
    veilPhase = 'in';
    if (landing === 'ready') {
      chapter = 0;
      index = 0;
      frame.y = filmYOf(READY_SECTION, READY_PROGRESS);
      pendingPause = false;
      setMode('ready');
      return;
    }
    if (landing === 'end') {
      index = script.shots.length - 1;
      const last = script.shots[index];
      t = last?.duration ?? 0;
      frame.y = last?.toY ?? frame.y;
      setMode('ended');
    } else {
      frame.y = script.shots[index]?.fromY ?? frame.y;
      setMode('playing');
      void ensure(chapter + 1);
    }
    if (pendingPause) {
      pendingPause = false;
      resumeMode = mode;
      veilPhase = 'none';
      frame.veil = 0;
      setMode('paused');
    }
  };

  const goForward = (): void => {
    const script = scripts[chapter];
    if (script === null || script === undefined) {
      return;
    }
    const nextShot = script.shots[index + 1];
    if (nextShot === undefined) {
      if (chapter + 1 >= PIN_CHAPTERS.length) {
        markSeen(chapter);
        setMode('ended');
        return;
      }
      seek({ chapter: chapter + 1, index: 0 });
      return;
    }
    if (nextShot.cut) {
      seek({ chapter, index: index + 1 });
      return;
    }
    index += 1;
    t = 0;
    setMode('playing');
  };

  const shorten = (): void => {
    const shot = shotOf();
    if (shot === undefined || !shot.shortenable) {
      return;
    }
    const nextBeat = shot.beatTimes.find((time) => time > t + BEAT_AFTER);
    const goal = nextBeat ?? shot.duration;
    if (goal - t < BEAT_TOO_CLOSE) {
      return;
    }
    const still = Math.abs(shot.to - shot.from) < 1e-6;
    fastForwardRate = still
      ? FAST_FORWARD
      : Math.min(FAST_FORWARD, Math.max(1, (goal - t) / CAMERA_MIN_SECONDS));
    fastForwardTo = goal;
    block();
  };

  const advance = (dt: number, live: boolean): void => {
    let shot = shotOf();
    if (shot === undefined) {
      void ensure(chapter);
      return;
    }
    if (closedGate(shot)) {
      enterGate(shot);
      return;
    }
    t += dt * (fastForwardTo >= 0 ? fastForwardRate : 1);
    if (fastForwardTo >= 0 && t >= fastForwardTo) {
      t = fastForwardTo;
      fastForwardTo = -1;
    }
    while (t >= shot.duration) {
      if (shot.waitForPlays === true && live) {
        t = shot.duration;
        break;
      }
      const nextShot = scripts[chapter]?.shots[index + 1];
      if (shot.kind === 'read' || nextShot === undefined) {
        t = shot.duration;
        frame.y = filmYOf(shot.section, progressOf(shot, t));
        markSeen(chapter);
        goForward();
        return;
      }
      if (nextShot.cut) {
        t = shot.duration;
        frame.y = filmYOf(shot.section, progressOf(shot, t));
        seek({ chapter, index: index + 1 });
        return;
      }
      const overflow = t - shot.duration;
      index += 1;
      fastForwardTo = -1;
      t = nextShot.cut ? 0 : overflow;
      if (nextShot.cut) {
        frame.jumped = true;
      }
      shot = nextShot;
      if (closedGate(shot)) {
        enterGate(shot);
        return;
      }
    }
    frame.y = filmYOf(shot.section, progressOf(shot, t));
  };

  const chromeOf = (shot: FilmShot | undefined): PinFilmChrome => {
    if (mode === 'ready') {
      return 'hidden';
    }
    if (mode !== 'playing' && mode !== 'seeking') {
      return 'stop';
    }
    if (shot?.chrome === 'breath') {
      return 'breath';
    }
    if (shot?.section === 'opening') {
      return 'hush';
    }
    return shot?.id === GOLD_SHOT && !streakLit && t < GOLD_HUSH_LIMIT ? 'hush' : 'film';
  };

  const actionOf = (): PinActionId | null => {
    switch (mode) {
      case 'ready':
        return 'start';
      case 'paused':
        return 'resume';
      case 'ended':
        return explorable ? 'explore' : 'replay';
      case 'seeking':
        return offline() ? 'retry' : null;
      case 'stopped':
        return gate.active() ? gateActionOf() : 'next';
      default:
        return 'next';
    }
  };

  const gateActionOf = (): PinActionId => {
    const shotGate = shotOf()?.gate;
    if (shotGate === undefined) {
      return 'next';
    }
    return plainGates && shotGate.kind === 'hold' ? 'expose' : shotGate.action;
  };

  const atFirstStart = (): boolean => chapter === 0 && index === 0 && t < AT_START_SECONDS;

  const stopPOf = (shot: FilmShot | undefined): number | null => {
    if (mode !== 'stopped' || shot === undefined) {
      return null;
    }
    const at = gate.active() ? shot.from : progressOf(shot, t);
    return Math.round(at * STOP_P_STEPS) / STOP_P_STEPS;
  };

  const helperOf = (lost: boolean): PinHelperId | null => {
    if (lost) {
      return 'offline';
    }
    if (mode === 'ready') {
      return 'start';
    }
    if (mode === 'paused') {
      return 'paused';
    }
    if (gating()) {
      return gate.helper();
    }
    return mode === 'stopped' && elapsed - stopSince >= IDLE_HELPER_SECONDS ? 'idle' : null;
  };

  const publish = (): void => {
    const shot = mode === 'ready' ? undefined : shotOf();
    draft.mode = mode;
    draft.chapter = chapter;
    draft.shotId = shot?.id ?? null;
    draft.section = shot?.section ?? null;
    draft.stopKind = mode === 'stopped' ? (gate.active() ? 'gate' : 'read') : null;
    draft.action = actionOf();
    const lost = offline();
    draft.actionLive =
      lost ||
      (gating() && gate.live()) ||
      (mode !== 'playing' && mode !== 'seeking' && !gating()) ||
      (mode === 'playing' && (shot?.shortenable ?? false));
    draft.helper = helperOf(lost);
    const gated = gating();
    draft.gate = gated ? gate.kind() : null;
    draft.ladder = gated ? gate.ladder() : 0;
    draft.holding = gated && gate.holding();
    draft.demo = gated ? gate.demo() : 0;
    draft.counting = gated && gate.counting();
    draft.chrome = chromeOf(shot);
    draft.canBack = mode !== 'ready' && !atFirstStart();
    draft.canPause =
      mode === 'playing' ||
      mode === 'stopped' ||
      mode === 'paused' ||
      mode === 'ended' ||
      (mode === 'seeking' && target !== null && target.landing !== 'ready');
    draft.seen = seen;
    draft.atEnd = mode === 'ended' || (mode === 'paused' && resumeMode === 'ended');
    draft.stopP = stopPOf(shot);
    draft.card = shot?.card ?? null;
    if (shot?.id !== GOLD_SHOT) {
      streakLit = false;
    }
    store.update(draft);
  };

  const writeMood = (): void => {
    const shown =
      mode === 'playing' || mode === 'paused' || mode === 'stopped' || mode === 'seeking';
    const shot = shown ? shotOf() : undefined;
    frame.mood = mood.step(shot, scripts[chapter]?.shots[index - 1], t);
  };

  const writeFrame = (): void => {
    const shot = shotOf();
    const script = scripts[chapter];
    const gateBusy = gating() && gate.busy();
    frame.moving = mode === 'playing' || gateBusy;
    frame.idle = mode !== 'playing' && veilPhase === 'none' && !gateBusy;
    frame.gateP = gate.active() ? gate.fraction() : 0;
    frame.auto = gating() ? gate.auto() : 0;
    frame.gateDim = gate.active() ? gate.dim() : 0;
    frame.counter = gate.active() ? gate.counter() : null;
    frame.counterValue = gate.active() ? gate.counterValue() : -1;
    frame.exposure = 1 - GATE_DIM_EXPOSURE * frame.gateDim;
    frame.shotP =
      mode === 'ready' || shot === undefined ? 0 : Math.min(1, t / Math.max(shot.duration, 0.001));
    frame.chapterP =
      script === null || script === undefined || mode === 'ready'
        ? 0
        : Math.min(1, ((script.starts[index] ?? 0) + t) / Math.max(script.total, 0.001));
  };

  const currentP = (): number => {
    const shot = shotOf();
    if (shot === undefined) {
      return 0;
    }
    return gate.active() ? gate.progress() : progressOf(shot, t);
  };

  void ensure(0);
  void ensure(1);

  const jumpTo = async (shotId: string, seconds: number): Promise<boolean> => {
    await Promise.all(PIN_CHAPTERS.map((_, at) => ensure(at)));
    for (const [at, script] of scripts.entries()) {
      const position = script?.shots.findIndex((shot) => shot.id === shotId) ?? -1;
      const shot = script?.shots[position];
      if (shot === undefined) {
        continue;
      }
      closeGates();
      chapter = at;
      index = position;
      t = Math.min(seconds, shot.duration);
      target = null;
      veilPhase = 'none';
      frame.veil = 0;
      frame.jumped = true;
      frame.y = filmYOf(shot.section, progressOf(shot, t));
      mode = shot.kind === 'read' && t >= shot.duration ? 'stopped' : 'playing';
      stopSince = elapsed;
      seen |= (1 << chapter) - 1;
      return true;
    }
    return false;
  };

  return {
    store,
    step: (dt, live, still) => {
      steps += 1;
      frame.jumped = false;
      if (mode !== 'paused') {
        elapsed += dt;
      }
      if (veilPhase === 'out') {
        frame.veil = Math.min(1, frame.veil + dt / DIP_OUT_SECONDS);
        if (frame.veil >= 1) {
          tryJump();
        }
      } else if (veilPhase === 'in') {
        frame.veil = Math.max(0, frame.veil - dt / DIP_IN_SECONDS);
        if (frame.veil <= 0) {
          veilPhase = 'none';
        }
      }
      if (gating()) {
        const shot = shotOf();
        const outcome = gate.step(dt * rate, still);
        if (shot !== undefined) {
          if (outcome === 'wait') {
            t = gate.fraction() * shot.duration;
            frame.y = filmYOf(shot.section, gate.progress());
          } else {
            openShot(shot, outcome);
          }
        }
      } else if (mode === 'playing') {
        if (frame.jumped) {
          const shot = shotOf();
          if (shot !== undefined) {
            frame.y = shot.fromY;
          }
        } else {
          advance(dt * rate, live);
        }
      }
      writeFrame();
      writeMood();
      publish();
      return frame;
    },
    act: () => {
      if (blocked()) {
        return;
      }
      switch (mode) {
        case 'ready':
          index = 0;
          chapter = 0;
          t = 0;
          setMode('playing');
          void ensure(1);
          return;
        case 'playing':
          shorten();
          return;
        case 'stopped': {
          const shot = shotOf();
          if (shot !== undefined && gate.active()) {
            const outcome = gate.act();
            if (outcome !== 'wait') {
              openShot(shot, outcome);
            }
            return;
          }
          goForward();
          return;
        }
        case 'paused':
          setMode(resumeMode);
          return;
        case 'seeking':
          if (offline()) {
            retryLoad();
          }
          return;
        default:
          if (offline()) {
            retryLoad();
          }
          return;
      }
    },
    back: () => {
      if (mode === 'ready' || atFirstStart()) {
        return;
      }
      const moment = now();
      if (mode === 'seeking') {
        if (veilPhase === 'out' && target !== null && moment - lastBackAt < BACK_REPEAT_MS) {
          target = shotBefore(target);
          lastBackAt = moment;
        }
        return;
      }
      if (mode === 'ended') {
        lastBackAt = moment;
        seek({ chapter: PIN_CHAPTERS.length - 1, index: 'last-sequence' });
        return;
      }
      if (restingAtGate()) {
        gate.release();
        lastBackAt = moment;
        seek(leadInOf(chapter, index));
        return;
      }
      const playing = mode === 'playing' || (mode === 'paused' && resumeMode === 'playing');
      if (playing) {
        lastBackAt = moment;
        const here: SeekTarget = { chapter, index };
        seek(t < SHOT_BACK_SECONDS ? shotBefore(here) : here);
        return;
      }
      const start = sequenceStartOf(chapter, index);
      let next: SeekTarget = { chapter, index: start };
      if (moment - lastBackAt < BACK_REPEAT_MS) {
        if (start > 0) {
          next = { chapter, index: sequenceStartOf(chapter, start - 1) };
        } else if (chapter > 0) {
          next = { chapter: chapter - 1, index: 'last-sequence' };
        }
      }
      lastBackAt = moment;
      seek(next);
    },
    pause: () => {
      if (mode === 'seeking' && target !== null && target.landing !== 'ready') {
        pendingPause = true;
        return;
      }
      if (mode === 'playing' || mode === 'stopped' || mode === 'ended') {
        gate.release();
        resumeMode = mode;
        setMode('paused');
      }
    },
    resume: () => {
      pendingPause = false;
      if (mode === 'paused') {
        setMode(resumeMode);
      }
    },
    jumpChapter: (next) => {
      if (next < 0 || next >= PIN_CHAPTERS.length) {
        return;
      }
      lastBackAt = Number.NEGATIVE_INFINITY;
      void ensure(next);
      seek({ chapter: next, index: 0 });
    },
    end: () => {
      void ensure(LAST_CHAPTER);
      seek({ chapter: LAST_CHAPTER, index: 'last-shot', landing: 'end' });
    },
    restart: () => {
      seen = 0;
      seek({ chapter: 0, index: 0, landing: 'ready' });
    },
    replayScene: () => {
      if (mode === 'ready') {
        return;
      }
      seek({ chapter, index: sequenceStartOf(chapter, index) });
    },
    startOver: () => {
      seek({ chapter: 0, index: 0 });
    },
    setExplorable: (next) => {
      explorable = next;
    },
    press: (down, source) => {
      if (gating()) {
        gate.press(down, now(), source);
        return;
      }
      if (!down) {
        gate.release();
      }
    },
    gateFraction: () => (gate.active() ? gate.fraction() : 0),
    setPlainGates: (plain) => {
      plainGates = plain;
    },
    setStreak: (lit) => {
      if (lit && mode === 'playing' && shotOf()?.id === GOLD_SHOT) {
        streakLit = true;
      }
    },
    mood: () => mood,
    probe: import.meta.env.DEV
      ? {
          audit: async () => {
            await Promise.all(PIN_CHAPTERS.map((_, at) => ensure(at)));
            const { auditFilm } = await loadCompiler();
            return auditFilm(scripts.flatMap((script) => (script === null ? [] : [script])));
          },
          setRate: (next) => {
            rate = next;
          },
          jumpTo,
          snapshot: store.getSnapshot,
          state: () => ({
            mode,
            chapter,
            shotId: shotOf()?.id ?? null,
            t,
            duration: shotOf()?.duration ?? 0,
            y: frame.y,
            steps,
            p: currentP(),
            gate: gate.active() ? gate.kind() : null,
            gateFraction: gate.fraction(),
            ladder: gate.ladder(),
            helper: store.getSnapshot().helper,
          }),
        }
      : null,
  };
};
