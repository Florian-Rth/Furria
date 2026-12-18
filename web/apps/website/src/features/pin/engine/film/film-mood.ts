import { EXIT_SHARE, fadeOf } from '../../pin-beat-style';
import { PIN_COPY } from '../../pin-content';
import type { PinSectionId } from '../../pin-sections';
import { clamp01, easeInOutSine, easeOutCubic } from '../easing';
import type { FilmShot } from './film-dwell';

export interface FilmMoodFrame {
  exposure: number;
  ambient: number;
}

export interface FilmMood {
  step: (shot: FilmShot | undefined, previous: FilmShot | undefined, t: number) => FilmMoodFrame;
  lift: (section: PinSectionId, p: number, gated: boolean, dt: number) => number;
}

const BREATH_EXPOSURE = 0.62;
const BREATH_FALL = 0.45;
const BREATH_RISE = 0.9;
const LIFT_RATE = 0.08;
const LIFT_EDGE = 0.0002;

const liftGoalOf = (section: PinSectionId, p: number): number => {
  let goal = p;
  let cap = Number.POSITIVE_INFINITY;
  for (const beat of PIN_COPY[section]) {
    for (const line of beat.lines) {
      const [entry, exit] = line.window;
      const fade = fadeOf(line.window, beat.fade);
      if (entry > p) {
        cap = Math.min(cap, entry);
      } else if (exit > p) {
        cap = Math.min(cap, exit - fade * EXIT_SHARE);
        if (!('cue' in line) || line.cue === undefined) {
          goal = Math.max(goal, entry + fade);
        }
      }
    }
  }
  return Math.max(p, Math.min(goal, cap - LIFT_EDGE));
};

const ambientOf = (shot: FilmShot, previous: FilmShot | undefined, t: number): number => {
  if (shot.chrome === 'breath') {
    return 1 - easeOutCubic(clamp01(t / BREATH_FALL));
  }
  if (previous?.chrome === 'breath') {
    return easeInOutSine(clamp01(t / BREATH_RISE));
  }
  return 1;
};

const exposureOf = (shot: FilmShot, previous: FilmShot | undefined, t: number): number => {
  if (shot.chrome === 'breath') {
    return 1 - (1 - BREATH_EXPOSURE) * easeOutCubic(clamp01(t / BREATH_FALL));
  }
  if (previous?.chrome === 'breath') {
    return BREATH_EXPOSURE + (1 - BREATH_EXPOSURE) * easeInOutSine(clamp01(t / BREATH_RISE));
  }
  return 1;
};

export const createFilmMood = (): FilmMood => {
  const lifts = new Map<PinSectionId, number>();
  const liftBases = new Map<PinSectionId, number>();
  const frame: FilmMoodFrame = { exposure: 1, ambient: 1 };

  return {
    step: (shot, previous, t) => {
      frame.exposure = shot === undefined ? 1 : exposureOf(shot, previous, t);
      frame.ambient = shot === undefined ? 1 : ambientOf(shot, previous, t);
      return frame;
    },
    lift: (section, p, gated, dt) => {
      const base = liftBases.get(section) ?? p;
      const last = lifts.get(section) ?? p;
      liftBases.set(section, p);
      if (p < 0 || p >= 1 || p < base || (!gated && last <= p)) {
        lifts.set(section, p);
        return p;
      }
      const goal = liftGoalOf(section, p);
      const from = Math.max(p, last);
      const next =
        gated && goal > from ? Math.min(goal, from + LIFT_RATE * dt) : Math.min(from, goal);
      lifts.set(section, next);
      return next;
    },
  };
};
