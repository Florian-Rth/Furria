import type { PinFilmCard, PinShot, PinShotEase } from '../../film/film-types';
import { EXIT_SHARE, fadeOf } from '../../pin-beat-style';
import type { PinBeat, PinCopyLine } from '../../pin-content';
import { PIN_COPY } from '../../pin-content';
import { PIN_PLAY_MARKS } from '../../pin-play-marks';
import type { PinSectionId } from '../../pin-sections';
import {
  easeInOutCubic,
  easeInOutSine,
  easeInQuad,
  easeInSine,
  easeOutCubic,
  easeOutSine,
} from '../easing';
import { motionAt, WARP_EASE_SECONDS } from './film-motion';
import { filmYOf } from './film-track';

export type FilmEase = (t: number) => number;

export interface WarpSpan {
  from: number;
  to: number;
  factor: number;
}

export interface FilmShot extends PinShot {
  chapter: number;
  index: number;
  duration: number;
  motion: number;
  warp: WarpSpan[];
  motionOf: (time: number) => number;
  fromY: number;
  toY: number;
  curve: FilmEase;
  cut: boolean;
  sequenceStart: boolean;
  beatTimes: readonly number[];
  shortenable: boolean;
}

export interface FilmChapterScript {
  shots: readonly FilmShot[];
  starts: readonly number[];
  total: number;
}

const DWELL_FLOOR = 4;
const DWELL_BASE = 1.5;
const DWELL_PER_WORD = 0.45;
const HOLD_MARGIN = 0.005;
const SAME_Y = 1e-6;
const INVERSE_STEPS = 24;

const EASES: Record<PinShotEase, FilmEase> = {
  linear: (t) => t,
  inOutSine: easeInOutSine,
  inOutCubic: easeInOutCubic,
  outCubic: easeOutCubic,
  inQuad: easeInQuad,
};

const AUTO_EASES: Record<'in' | 'out' | 'both' | 'none', FilmEase> = {
  in: easeInSine,
  out: easeOutSine,
  both: easeInOutSine,
  none: (t) => t,
};

const wordCountOf = (text: string | undefined): number =>
  text === undefined ? 0 : text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

export const dwellOf = (words: number): number =>
  words === 0 ? 0 : Math.max(DWELL_FLOOR, DWELL_BASE + DWELL_PER_WORD * words);

const textOf = (line: PinCopyLine): string | undefined => {
  switch (line.kind) {
    case 'eyebrow':
    case 'headline':
    case 'line':
    case 'caption':
      return line.text;
    case 'monument':
      return line.figure;
    case 'counter':
      return undefined;
  }
};

const cardWordsOf = (card: PinFilmCard | undefined): number =>
  card === undefined
    ? 0
    : wordCountOf(card.eyebrow) +
      wordCountOf(card.headline) +
      wordCountOf(card.poster) +
      wordCountOf(card.line);

const revealedWordsOf = (section: PinSectionId, from: number, to: number): number => {
  if (to <= from) {
    return 0;
  }
  let words = 0;
  for (const beat of PIN_COPY[section]) {
    for (const line of beat.lines) {
      if (line.window[0] >= from && line.window[0] < to) {
        words += wordCountOf(textOf(line));
      }
    }
  }
  return words;
};

const beatAt = (section: PinSectionId, progress: number): PinBeat | undefined =>
  PIN_COPY[section].filter((beat) => beat.lines.some((line) => line.window[0] < progress)).at(-1);

const lineCeilingOf = (beat: PinBeat): number =>
  Math.min(
    ...beat.lines.map((line) => line.window[1] - fadeOf(line.window, beat.fade) * EXIT_SHARE),
  );

const holdOf = (section: PinSectionId, from: number, to: number): number => {
  const beat = beatAt(section, to);
  const copyCeiling = beat === undefined ? to : lineCeilingOf(beat) - HOLD_MARGIN;
  const playCeiling = Math.min(
    to,
    ...(PIN_PLAY_MARKS[section] ?? []).filter((at) => at >= from).map((at) => at - HOLD_MARGIN),
  );
  return Math.min(to, copyCeiling, playCeiling);
};

const autoEaseOf = (easeIn: boolean, easeOut: boolean): FilmEase => {
  if (easeIn && easeOut) {
    return AUTO_EASES.both;
  }
  if (easeIn) {
    return AUTO_EASES.in;
  }
  return easeOut ? AUTO_EASES.out : AUTO_EASES.none;
};

const realOf = (shot: FilmShot, motion: number): number =>
  shot.warp.reduce(
    (real, span) =>
      motion <= span.from ? real : real + (Math.min(motion, span.to) - span.from) * span.factor,
    0,
  );

const motionAtProgress = (shot: FilmShot, progress: number): number => {
  const span = shot.to - shot.from;
  if (Math.abs(span) < SAME_Y) {
    return 0;
  }
  const target = (progress - shot.from) / span;
  let low = 0;
  let high = 1;
  for (let step = 0; step < INVERSE_STEPS; step += 1) {
    const middle = (low + high) / 2;
    if (shot.curve(middle) < target) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return high * shot.motion;
};

const timeAtProgress = (shot: FilmShot, progress: number): number =>
  realOf(shot, motionAtProgress(shot, progress));

const splitAt = (warp: WarpSpan[], at: number): WarpSpan[] =>
  warp.flatMap((span) =>
    at > span.from && at < span.to
      ? [
          { from: span.from, to: at, factor: span.factor },
          { from: at, to: span.to, factor: span.factor },
        ]
      : [span],
  );

const slowZone = (shot: FilmShot, from: number, to: number, factor: number): void => {
  shot.warp = splitAt(splitAt(shot.warp, from), to).map((span) =>
    span.from >= from && span.to <= to ? { ...span, factor: Math.max(span.factor, factor) } : span,
  );
  shot.duration = realOf(shot, shot.motion);
};

const easedEdgesLossOf = (factor: number): number => {
  const root = Math.sqrt(Math.max(1, factor));
  return (2 * WARP_EASE_SECONDS * (root - 1)) / (root + 1);
};

const stretchShot = (shot: FilmShot, span: LineSpan, deficit: number): void => {
  if (Math.abs(shot.to - shot.from) < SAME_Y) {
    shot.motion += deficit;
    shot.warp = [{ from: 0, to: shot.motion, factor: 1 }];
    shot.duration = shot.motion;
    return;
  }
  const low = Math.max(Math.min(shot.from, shot.to), span.opaqueFrom);
  const high = Math.min(Math.max(shot.from, shot.to), span.opaqueTo);
  const enter = Math.min(motionAtProgress(shot, low), motionAtProgress(shot, high));
  const leave = Math.max(motionAtProgress(shot, low), motionAtProgress(shot, high));
  if (leave - enter < SAME_Y) {
    return;
  }
  const real = realOf(shot, leave) - realOf(shot, enter);
  const factor = (real + deficit) / (leave - enter);
  slowZone(shot, enter, leave, (real + deficit + easedEdgesLossOf(factor)) / (leave - enter));
};

interface ResolvedShot {
  shot: PinShot;
  from: number;
  to: number;
}

const resolveHolds = (shots: readonly PinShot[]): ResolvedShot[] =>
  shots.reduce<ResolvedShot[]>((resolved, shot) => {
    const previous = resolved.at(-1);
    const adoptsHold =
      previous !== undefined &&
      previous.shot.hold === true &&
      previous.shot.section === shot.section &&
      Math.abs(previous.shot.to - shot.from) < SAME_Y;
    const from = adoptsHold && previous !== undefined ? previous.to : shot.from;
    const to = shot.hold === true ? holdOf(shot.section, from, shot.to) : shot.to;
    resolved.push({ shot, from, to });
    return resolved;
  }, []);

interface LineSpan {
  section: PinSectionId;
  id: string;
  start: number;
  opaqueFrom: number;
  opaqueTo: number;
  words: number;
}

const spansOf = (section: PinSectionId): LineSpan[] =>
  PIN_COPY[section].flatMap((beat, beatIndex) =>
    beat.lines.flatMap((line, lineIndex) => {
      if ('cue' in line && line.cue !== undefined) {
        return [];
      }
      const fade = fadeOf(line.window, beat.fade);
      const opaqueFrom = line.window[0] + fade;
      const opaqueTo = line.window[1] - fade * EXIT_SHARE;
      const words = wordCountOf(textOf(line));
      if (opaqueTo <= opaqueFrom || words === 0) {
        return [];
      }
      return [
        {
          section,
          id: `${section}.${beatIndex}.${lineIndex}`,
          start: line.window[0],
          opaqueFrom,
          opaqueTo,
          words,
        },
      ];
    }),
  );

const showsSectionCopy = (shot: FilmShot): boolean =>
  shot.card === undefined && shot.chrome === undefined;

const secondsInSpan = (shot: FilmShot, from: number, to: number): number => {
  const low = Math.min(shot.from, shot.to);
  const high = Math.max(shot.from, shot.to);
  if (high - low < SAME_Y) {
    return shot.from >= from && shot.from <= to ? shot.duration : 0;
  }
  const enter = Math.max(low, from);
  const leave = Math.min(high, to);
  if (leave <= enter) {
    return 0;
  }
  return Math.abs(timeAtProgress(shot, leave) - timeAtProgress(shot, enter));
};

const holdsSpan = (shot: FilmShot, span: LineSpan): boolean =>
  shot.kind === 'read' && shot.to >= span.opaqueFrom && shot.to <= span.opaqueTo;

interface LineDwell {
  span: LineSpan;
  visible: number;
  required: number;
  held: boolean;
  shares: number[];
}

const chapterSpansOf = (shots: readonly FilmShot[]): LineSpan[] =>
  [...new Set(shots.map((shot) => shot.section))].flatMap(spansOf);

const lineDwellOf = (shots: readonly FilmShot[], span: LineSpan): LineDwell | null => {
  const shares = shots.map((shot) =>
    shot.section === span.section && showsSectionCopy(shot)
      ? secondsInSpan(shot, span.opaqueFrom, span.opaqueTo)
      : 0,
  );
  const visible = shares.reduce((sum, share) => sum + share, 0);
  if (visible <= 0) {
    return null;
  }
  const held = shots.some(
    (shot) => shot.section === span.section && showsSectionCopy(shot) && holdsSpan(shot, span),
  );
  return { span, visible, required: dwellOf(span.words), held, shares };
};

const lineDwellsOf = (shots: readonly FilmShot[]): LineDwell[] =>
  chapterSpansOf(shots).flatMap((span) => {
    const line = lineDwellOf(shots, span);
    return line === null ? [] : [line];
  });

const STRETCH_PASSES = 4;

const stretchForLines = (shots: FilmShot[]): void => {
  for (let pass = 0; pass < STRETCH_PASSES; pass += 1) {
    for (const span of chapterSpansOf(shots)) {
      const line = lineDwellOf(shots, span);
      if (line === null) {
        continue;
      }
      const deficit = line.required - line.visible;
      if (line.held || deficit <= 0.01) {
        continue;
      }
      let best = -1;
      line.shares.forEach((share, position) => {
        const shot = shots[position];
        const bestShare = line.shares[best] ?? 0;
        if (shot !== undefined && shot.fixedLength !== true && share > bestShare) {
          best = position;
        }
      });
      const shot = shots[best];
      const share = line.shares[best] ?? 0;
      if (shot === undefined || share <= 0) {
        continue;
      }
      stretchShot(shot, line.span, deficit);
    }
  }
};

const beatTimesOf = (shot: FilmShot): number[] => {
  if (!showsSectionCopy(shot)) {
    return [];
  }
  const low = Math.min(shot.from, shot.to);
  const high = Math.max(shot.from, shot.to);
  const times = spansOf(shot.section)
    .filter((span) => span.start > low && span.start < high)
    .map((span) => timeAtProgress(shot, span.start));
  return [...new Set(times)].sort((a, b) => a - b);
};

export const compileChapter = (chapter: number, source: readonly PinShot[]): FilmChapterScript => {
  const resolved = resolveHolds(source);
  const shots: FilmShot[] = [];
  resolved.forEach(({ shot, from, to }, index) => {
    const previous = resolved[index - 1];
    const next = resolved[index + 1];
    const fromY = filmYOf(shot.section, from);
    const toY = filmYOf(shot.section, to);
    const cut =
      previous === undefined ||
      Math.abs(filmYOf(previous.shot.section, previous.to) - fromY) > SAME_Y;
    const nextCut =
      next === undefined || Math.abs(filmYOf(next.shot.section, next.from) - toY) > SAME_Y;
    const easeIn = cut || previous?.shot.kind === 'read' || shot.kind === 'gate';
    const easeOut = nextCut || shot.kind === 'read' || next?.shot.kind === 'gate';
    const curve = shot.ease === undefined ? autoEaseOf(easeIn, easeOut) : EASES[shot.ease];
    const minimum = dwellOf(revealedWordsOf(shot.section, from, to) + cardWordsOf(shot.card));
    const duration = shot.fixedLength === true ? shot.seconds : Math.max(shot.seconds, minimum);
    const compiled: FilmShot = {
      ...shot,
      from,
      to,
      chapter,
      index,
      duration,
      motion: duration,
      warp: [{ from: 0, to: duration, factor: 1 }],
      motionOf: (time) => time,
      fromY,
      toY,
      curve,
      cut,
      sequenceStart: index === 0 || previous?.shot.kind === 'read' || shot.kind === 'gate',
      beatTimes: [],
      shortenable:
        shot.kind !== 'gate' &&
        shot.fixedLength !== true &&
        shot.waitForPlays !== true &&
        shot.chrome === undefined,
    };
    shots.push(compiled);
  });
  stretchForLines(shots);
  for (const shot of shots) {
    shot.beatTimes = beatTimesOf(shot);
    shot.motionOf = (time) => motionAt(shot, time);
  }
  const starts = shots.reduce<number[]>((sums, _shot, index) => {
    sums.push(index === 0 ? 0 : (sums[index - 1] ?? 0) + (shots[index - 1]?.duration ?? 0));
    return sums;
  }, []);
  const total = (starts.at(-1) ?? 0) + (shots.at(-1)?.duration ?? 0);
  return { shots, starts, total };
};

const opacityIssuesOf = (shot: FilmShot, progress: number): string[] => {
  const beat = beatAt(shot.section, progress);
  if (beat === undefined) {
    return [];
  }
  return beat.lines.flatMap((line) => {
    const fade = fadeOf(line.window, beat.fade);
    const entry = 'cue' in line ? 1 : (progress - line.window[0]) / fade;
    const exit = (line.window[1] - progress) / (fade * EXIT_SHARE);
    return entry >= 1 && exit >= 1 ? [] : [`${shot.id}: copy not at full opacity at ${progress}`];
  });
};

const DWELL_TOLERANCE = 0.05;

const dwellIssuesOf = (script: FilmChapterScript): string[] =>
  lineDwellsOf(script.shots).flatMap((line) =>
    line.held || line.visible >= line.required - DWELL_TOLERANCE
      ? []
      : [
          `dwell ${line.span.id}: ${line.visible.toFixed(2)} s visible, ${line.required.toFixed(2)} s needed`,
        ],
  );

const sequenceIssuesOf = (script: FilmChapterScript): string[] =>
  script.shots.flatMap((shot) => {
    const marks = PIN_PLAY_MARKS[shot.section] ?? [];
    return marks.flatMap((at) => {
      const crossedLater = script.shots.some(
        (later) =>
          later.index >= shot.index &&
          later.section === shot.section &&
          Math.min(later.from, later.to) < at &&
          Math.max(later.from, later.to) >= at,
      );
      return crossedLater && shot.from >= at
        ? [`${shot.id}: jump target ${shot.from} past unplayed play at ${at}`]
        : [];
    });
  });

export const auditFilm = (scripts: readonly FilmChapterScript[]): string[] => {
  const reached = new Map<PinSectionId, number>();
  const issues: string[] = [];
  for (const script of scripts) {
    for (const shot of script.shots) {
      const marks = PIN_PLAY_MARKS[shot.section] ?? [];
      const before = reached.get(shot.section) ?? Number.NEGATIVE_INFINITY;
      const stopP = shot.kind === 'gate' ? shot.from : shot.to;
      const stopping = shot.kind !== 'flow';
      for (const at of marks) {
        const unplayed = before < at && !(shot.kind === 'read' && shot.from < at);
        if (stopping && unplayed && stopP >= at) {
          issues.push(`${shot.id}: stop ${stopP} on or past play at ${at}`);
        }
        if (shot.kind === 'read' && shot.from < at && stopP >= at && shot.waitForPlays !== true) {
          issues.push(`${shot.id}: read stop crosses play at ${at}`);
        }
      }
      if (shot.kind === 'read') {
        issues.push(...opacityIssuesOf(shot, shot.to));
      }
      reached.set(shot.section, Math.max(before, shot.from, shot.to));
    }
    issues.push(...dwellIssuesOf(script), ...sequenceIssuesOf(script));
  }
  return issues;
};
