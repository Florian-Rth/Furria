import type { PinGate, PinGateCounter, PinGateKind } from '../../film/film-types';
import { easeInOutSine } from '../easing';
import type { PinGateLadder, PinHelperId } from './film-store';

export type GateOutcome = 'wait' | 'open' | 'done';

export type PinPressSource = 'pointer' | 'key' | 'slip';

export interface FilmGate {
  enter: (gate: PinGate, from: number, to: number, plain: boolean) => void;
  clear: () => void;
  active: () => boolean;
  step: (dt: number, still: boolean) => GateOutcome;
  act: () => GateOutcome;
  press: (down: boolean, atMs: number, source: PinPressSource) => void;
  release: () => void;
  progress: () => number;
  fraction: () => number;
  auto: () => number;
  dim: () => number;
  busy: () => boolean;
  live: () => boolean;
  kind: () => PinGateKind | null;
  ladder: () => PinGateLadder;
  helper: () => PinHelperId;
  holding: () => boolean;
  demo: () => number;
  counter: () => PinGateCounter | null;
  counterValue: () => number;
  counting: () => boolean;
}

const DEMO_AT = 3;
const RING_AT = 6;
const AUTO_AT = 14;
const SHORT_PRESS_MS = 1200;
const CHAIN_GAP = 0.4;
const HINT_SECONDS = 3;
const RELEASE_NOTE_SECONDS = 3;
const STEP_SECONDS = 1.6;
const DIM_SECONDS = 0.45;

interface GateRun {
  from: number;
  to: number;
  u: number;
}

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const createFilmGate = (): FilmGate => {
  let gate: PinGate | null = null;
  let from = 0;
  let to = 1;
  let plain = false;
  let clock = 0;
  let ladderT = 0;
  let fraction = 0;
  let holding = false;
  let pressAt = 0;
  let heldFor = 0;
  let performing = false;
  let autoPerforming = false;
  let run: GateRun | null = null;
  let autoRun = false;
  let chained = false;
  let stepIndex = 0;
  let demo = 0;
  let demoShown = false;
  let shortUntil = Number.NEGATIVE_INFINITY;
  let shortKey = false;
  let releasedUntil = Number.NEGATIVE_INFINITY;
  let releasedOnce = false;
  let heldOnce = false;
  let ringAt = RING_AT;
  let autoAt = AUTO_AT;
  let ringDemoShown = false;
  let dim = 0;

  const kindOf = (): PinGateKind | null => {
    if (gate === null) {
      return null;
    }
    return plain ? 'tap' : gate.kind;
  };

  const progressOf = (): number => from + (to - from) * fraction;

  const showDemo = (): void => {
    demo += 1;
  };

  const startRun = (auto: boolean): GateOutcome => {
    if (gate === null || gate.kind !== 'tap') {
      return 'wait';
    }
    const step = gate.steps[stepIndex];
    if (step === undefined) {
      return 'done';
    }
    if (gate.steps.length === 1) {
      return 'open';
    }
    stepIndex += 1;
    autoRun = auto;
    run = { from: fraction, to: clamp01((step - from) / Math.max(to - from, 1e-6)), u: 0 };
    return 'wait';
  };

  const perform = (auto: boolean): GateOutcome => {
    if (gate === null || run !== null || performing) {
      return 'wait';
    }
    if (gate.kind === 'tap') {
      return startRun(auto);
    }
    holding = false;
    performing = true;
    autoPerforming = auto;
    return 'wait';
  };

  const stepHold = (dt: number, seconds: number): GateOutcome => {
    if (holding) {
      heldFor += dt;
    }
    if (holding || performing) {
      fraction = Math.min(1, fraction + dt / seconds);
    }
    return fraction >= 1 ? 'done' : 'wait';
  };

  const stepTap = (dt: number, steps: number): GateOutcome => {
    if (run === null) {
      return 'wait';
    }
    run.u = Math.min(1, run.u + dt / STEP_SECONDS);
    fraction = run.from + (run.to - run.from) * easeInOutSine(run.u);
    if (run.u < 1) {
      return 'wait';
    }
    fraction = run.to;
    run = null;
    autoRun = false;
    ladderT = 0;
    ringAt = 0;
    autoAt = CHAIN_GAP;
    ringDemoShown = true;
    chained = stepIndex < steps;
    return stepIndex >= steps ? 'done' : 'wait';
  };

  const engaged = (): boolean => holding || performing || run !== null;

  const hasCounter = (): boolean => gate?.counter !== undefined;

  const helperOf = (): PinHelperId => {
    if (chained || autoPerforming || (autoRun && run !== null)) {
      return 'gate-auto';
    }
    if (holding || run !== null || performing) {
      return 'gate-counter';
    }
    if (shortUntil > clock) {
      return shortKey ? 'gate-short-key' : 'gate-short';
    }
    if (releasedUntil > clock) {
      return 'gate-released';
    }
    if (ladderT >= ringAt) {
      return 'gate-auto-soon';
    }
    return fraction > 0 && hasCounter() ? 'gate-again' : 'gate-hint';
  };

  const ladderOf = (): PinGateLadder => {
    if (autoPerforming || ladderT >= autoAt) {
      return 3;
    }
    if (ladderT >= ringAt) {
      return 2;
    }
    return ladderT >= DEMO_AT ? 1 : 0;
  };

  const dimGoal = (): number =>
    gate?.kind === 'hold' &&
    !plain &&
    heldOnce &&
    !holding &&
    !performing &&
    fraction > 0 &&
    fraction < 1
      ? 1
      : 0;

  const release = (): void => {
    holding = false;
  };

  const releaseHold = (atMs: number, source: PinPressSource): void => {
    holding = false;
    if (Math.min(atMs - pressAt, heldFor * 1000) < SHORT_PRESS_MS) {
      shortUntil = clock + HINT_SECONDS;
      shortKey = source === 'key';
      showDemo();
      return;
    }
    heldOnce = true;
    ladderT = 0;
    if (fraction >= 1) {
      return;
    }
    if (source === 'slip') {
      shortUntil = clock + HINT_SECONDS;
      shortKey = false;
      return;
    }
    if (!releasedOnce) {
      releasedOnce = true;
      releasedUntil = clock + RELEASE_NOTE_SECONDS;
    }
  };

  return {
    enter: (next, nextFrom, nextTo, nextPlain) => {
      gate = next;
      from = nextFrom;
      to = nextTo;
      plain = nextPlain;
      clock = 0;
      ladderT = 0;
      fraction = 0;
      holding = false;
      performing = false;
      autoPerforming = false;
      run = null;
      autoRun = false;
      chained = false;
      stepIndex = 0;
      demo = 0;
      demoShown = false;
      shortUntil = Number.NEGATIVE_INFINITY;
      shortKey = false;
      releasedUntil = Number.NEGATIVE_INFINITY;
      releasedOnce = false;
      heldOnce = false;
      ringAt = RING_AT;
      autoAt = AUTO_AT;
      ringDemoShown = false;
      dim = 0;
    },
    clear: () => {
      gate = null;
      holding = false;
      performing = false;
      autoPerforming = false;
      run = null;
      dim = 0;
    },
    active: () => gate !== null,
    step: (dt) => {
      if (gate === null) {
        return 'wait';
      }
      clock += dt;
      if (!engaged()) {
        ladderT += dt;
      }
      if (!demoShown && ladderT >= DEMO_AT) {
        demoShown = true;
        showDemo();
      }
      if (!ringDemoShown && ladderT >= ringAt) {
        ringDemoShown = true;
        showDemo();
      }
      if (ladderT >= autoAt && !engaged()) {
        const outcome = perform(true);
        if (outcome !== 'wait') {
          return outcome;
        }
      }
      dim += (dimGoal() - dim) * Math.min(1, dt / DIM_SECONDS);
      switch (gate.kind) {
        case 'hold':
          return stepHold(dt, gate.seconds);
        case 'tap':
          return stepTap(dt, gate.steps.length);
      }
    },
    act: () => perform(false),
    press: (down, atMs, source) => {
      if (gate === null || plain) {
        return;
      }
      if (gate.kind !== 'hold' || performing) {
        return;
      }
      if (down && !holding) {
        holding = true;
        pressAt = atMs;
        heldFor = 0;
        shortUntil = Number.NEGATIVE_INFINITY;
        releasedUntil = Number.NEGATIVE_INFINITY;
        return;
      }
      if (!down && holding) {
        releaseHold(atMs, source);
      }
    },
    release,
    progress: progressOf,
    fraction: () => fraction,
    auto: () => (autoPerforming ? 1 : clamp01((ladderT - ringAt) / (autoAt - ringAt))),
    dim: () => dim,
    busy: () => engaged() || Math.abs(dimGoal() - dim) > 0.002,
    live: () => run === null && !performing && !chained,
    kind: kindOf,
    ladder: ladderOf,
    helper: helperOf,
    holding: () => holding,
    demo: () => demo,
    counter: () => gate?.counter ?? null,
    counterValue: () => {
      if (gate?.counter === undefined) {
        return -1;
      }
      return Math.round(fraction * gate.counter.minutes);
    },
    counting: () => hasCounter() && (fraction > 0 || holding || run !== null),
  };
};
