import type {
  KkLiveFollowBadgeMode,
  KkLiveFollowDockTone,
  KkLiveFollowRail,
  KkLiveFollowStopKind,
  KkLiveFollowTone,
} from '@furria/ui/KkLiveFollow';
import { isRunning } from '@/features/live-direction/live-direction-view';
import type { LiveEvening } from '@/features/live-direction/schemas';
import { isNotFoundError } from '@/lib/query-error';
import {
  BADGES,
  DOCK,
  ENDED_EARLY_META,
  ENDED_TITLE,
  FIRST_KICKER,
  LAST_KICKER,
  NEXT_KICKER,
  NEXT_META,
  NO_ORDER_KICKER,
  NO_ORDER_TITLE,
  NOT_PLAYED_META,
  OWN_CHIP,
  OWN_STAGE_EYEBROW,
  OWN_STAGE_KICKER,
  OWN_STATUS,
  STAGE_EYEBROW,
  TRIAL_ENDED_TITLE,
  toAheadLine,
  toLastMeta,
  toPlaceLine,
  toPlaceMeta,
  toPlayedKicker,
  toUntilKicker,
  toUntilLabel,
  toWaitTitle,
} from './live-follow-copy';
import type { MemberLiveEvening, MemberLiveLine } from './schemas';

export type FollowRead =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed' }
  | { kind: 'shown'; evening: MemberLiveEvening };

export const followReadOf = (
  evening: MemberLiveEvening | undefined,
  error: Error | null,
): FollowRead => {
  if (evening !== undefined) {
    return { kind: 'shown', evening };
  }
  if (isNotFoundError(error)) {
    return { kind: 'missing' };
  }

  return error === null ? { kind: 'loading' } : { kind: 'failed' };
};

export interface FollowHeadView {
  count: string;
  kicker: string;
  title: string;
  meta: string;
  tone: KkLiveFollowTone;
  badge: string;
  badgeMode: KkLiveFollowBadgeMode;
  label: string;
}

export interface FollowStopView {
  key: string;
  kind: KkLiveFollowStopKind;
  number: string;
  title: string;
  meta: string;
  eyebrow: string;
  own: boolean;
  target: boolean;
  chip: string;
  inFlow: boolean;
  railAbove: KkLiveFollowRail;
  railBelow: KkLiveFollowRail;
  focused: boolean;
}

export interface FollowDockItemView {
  key: string;
  title: string;
  status: string;
  done: boolean;
}

export interface FollowDockView {
  tone: KkLiveFollowDockTone;
  eyebrow: string;
  title: string;
  display: boolean;
  line: string;
  items: FollowDockItemView[];
}

export interface FollowView {
  head: FollowHeadView;
  stops: FollowStopView[];
  focusKey: string;
  dock: FollowDockView;
}

interface Placed {
  line: MemberLiveLine;
  index: number;
}

const isEnded = (evening: LiveEvening | null): evening is LiveEvening =>
  evening !== null && !isRunning(evening);

const notDoneBefore = (lines: readonly MemberLiveLine[], index: number): number =>
  lines.slice(0, index).filter((line) => line.state !== 'done').length;

const placedOf = (lines: readonly MemberLiveLine[]): Placed[] =>
  lines.map((line, index) => ({ line, index }));

const targetOf = (lines: readonly MemberLiveLine[]): Placed | undefined =>
  placedOf(lines).find(({ line }) => line.own && line.state !== 'done');

const stageOf = (lines: readonly MemberLiveLine[]): Placed | undefined =>
  placedOf(lines).find(({ line }) => line.state === 'onStage');

const joinMeta = (parts: readonly (string | null | undefined)[]): string =>
  parts
    .filter((part): part is string => part !== null && part !== undefined && part !== '')
    .join(' · ');

const actMetaOf = (line: MemberLiveLine): string =>
  joinMeta([line.actKind?.name, line.group?.name]);

const badgeOf = (evening: LiveEvening | null): Pick<FollowHeadView, 'badge' | 'badgeMode'> => {
  if (evening === null) {
    return { badge: BADGES.idle, badgeMode: 'quiet' };
  }
  const { trial } = evening;

  if (isRunning(evening)) {
    return trial
      ? { badge: BADGES.trial, badgeMode: 'trial' }
      : { badge: BADGES.live, badgeMode: 'live' };
  }

  return { badge: trial ? BADGES.trialEnded : BADGES.ended, badgeMode: 'quiet' };
};

const endedHeadOf = (
  evening: LiveEvening,
  lines: readonly MemberLiveLine[],
): Omit<FollowHeadView, 'badge' | 'badgeMode'> => {
  const played = lines.filter((line) => line.state === 'done' || line.state === 'onStage');
  const last = played.at(-1);
  const title = evening.trial ? TRIAL_ENDED_TITLE : ENDED_TITLE;
  const meta =
    evening.phase === 'endedEarly'
      ? ENDED_EARLY_META
      : last === undefined
        ? ''
        : toLastMeta(last.name);

  return {
    count: String(played.length),
    kicker: toPlayedKicker(lines.length),
    title,
    meta,
    tone: 'ink',
    label: title,
  };
};

const headOf = ({ evening, lines }: MemberLiveEvening): FollowHeadView => {
  const badge = badgeOf(evening);
  const total = lines.length;
  const target = targetOf(lines);
  const stage = stageOf(lines);

  if (isEnded(evening)) {
    return { ...endedHeadOf(evening, lines), ...badge };
  }
  if (target !== undefined && target.line.state !== 'onStage') {
    const count = notDoneBefore(lines, target.index);

    return {
      count: String(count),
      kicker: count === 0 ? FIRST_KICKER : toUntilKicker(count),
      title: target.line.name,
      meta: joinMeta([target.line.actKind?.name, toPlaceMeta(target.index + 1, total)]),
      tone: 'ink',
      label: toUntilLabel(count, target.line.name),
      ...badge,
    };
  }
  if (stage?.line.own === true) {
    return {
      count: String(stage.index + 1),
      kicker: OWN_STAGE_KICKER,
      title: stage.line.name,
      meta: joinMeta([stage.line.actKind?.name, toPlaceMeta(stage.index + 1, total)]),
      tone: 'accent',
      label: `${OWN_STAGE_KICKER}: ${stage.line.name}`,
      ...badge,
    };
  }

  const ahead = placedOf(lines).find(
    ({ line }) => line.state === 'next' || line.state === 'coming',
  );

  if (ahead !== undefined) {
    const kicker = stage === undefined && ahead.index === 0 ? FIRST_KICKER : NEXT_KICKER;

    return {
      count: String(ahead.index + 1),
      kicker,
      title: ahead.line.name,
      meta: joinMeta([actMetaOf(ahead.line), toPlaceMeta(ahead.index + 1, total)]),
      tone: 'ink',
      label: `${kicker}: ${ahead.line.name}`,
      ...badge,
    };
  }
  if (stage !== undefined) {
    return {
      count: String(stage.index + 1),
      kicker: LAST_KICKER,
      title: stage.line.name,
      meta: joinMeta([actMetaOf(stage.line), toPlaceMeta(stage.index + 1, total)]),
      tone: 'ink',
      label: `${LAST_KICKER}: ${stage.line.name}`,
      ...badge,
    };
  }

  return {
    count: '0',
    kicker: NO_ORDER_KICKER,
    title: NO_ORDER_TITLE,
    meta: '',
    tone: 'ink',
    label: NO_ORDER_TITLE,
    ...badge,
  };
};

const focusIndexOf = (lines: readonly MemberLiveLine[]): number => {
  const stage = lines.findIndex((line) => line.state === 'onStage');
  if (stage >= 0) {
    return stage;
  }
  const next = lines.findIndex((line) => line.state !== 'done');

  return next >= 0 ? next : lines.length - 1;
};

const stopMetaOf = (line: MemberLiveLine, evening: LiveEvening | null): string => {
  const act = actMetaOf(line);
  if (line.state === 'done' || line.state === 'onStage') {
    return act;
  }
  if (isEnded(evening)) {
    return joinMeta([NOT_PLAYED_META, act]);
  }

  return line.state === 'next' && isRunning(evening) ? joinMeta([NEXT_META, act]) : act;
};

const stopKindOf = (line: MemberLiveLine): KkLiveFollowStopKind => {
  if (line.state === 'done') {
    return 'done';
  }

  return line.state === 'onStage' ? 'stage' : 'coming';
};

const stopsOf = ({ evening, lines }: MemberLiveEvening): FollowStopView[] => {
  const target = targetOf(lines);
  const stage = stageOf(lines);
  const flowing =
    isRunning(evening) &&
    target !== undefined &&
    stage !== undefined &&
    target.line.state !== 'onStage' &&
    stage.index < target.index;
  const flowStart = flowing ? stage.index : -1;
  const flowEnd = flowing ? target.index : -1;
  const focusIndex = focusIndexOf(lines);

  return lines.map((line, index) => ({
    key: String(line.actId),
    kind: stopKindOf(line),
    number: String(index + 1),
    title: line.name,
    meta: stopMetaOf(line, evening),
    eyebrow: line.state === 'onStage' ? (line.own ? OWN_STAGE_EYEBROW : STAGE_EYEBROW) : '',
    own: line.own,
    target: target?.index === index,
    chip: line.own && stopKindOf(line) === 'coming' ? OWN_CHIP : '',
    inFlow: index > flowStart && index < flowEnd,
    railAbove: index === 0 ? 'none' : index > flowStart && index <= flowEnd ? 'flow' : 'rail',
    railBelow: index >= flowStart && index < flowEnd ? 'flow' : 'rail',
    focused: index === focusIndex,
  }));
};

const ownStatusOf = (
  evening: LiveEvening | null,
  lines: readonly MemberLiveLine[],
  { line, index }: Placed,
): string => {
  if (line.state === 'done') {
    return OWN_STATUS.done;
  }
  if (line.state === 'onStage') {
    return OWN_STATUS.onStage;
  }
  if (isRunning(evening)) {
    return line.state === 'next' ? OWN_STATUS.call : toAheadLine(notDoneBefore(lines, index));
  }

  return evening === null ? toPlaceLine(index + 1) : OWN_STATUS.notPlayed;
};

const dockItemsOf = (
  evening: LiveEvening | null,
  lines: readonly MemberLiveLine[],
): FollowDockItemView[] => {
  const own = placedOf(lines).filter(({ line }) => line.own);

  return own.length < 2
    ? []
    : own.map((placed) => ({
        key: String(placed.line.actId),
        title: placed.line.name,
        status: placed.line.state === 'done' ? '' : ownStatusOf(evening, lines, placed),
        done: placed.line.state === 'done',
      }));
};

const dockOf = ({ evening, lines }: MemberLiveEvening): FollowDockView => {
  const items = dockItemsOf(evening, lines);
  const hasOwn = lines.some((line) => line.own);
  const target = targetOf(lines);
  const plain = { tone: 'plain' as const, display: false, items };

  if (!hasOwn) {
    return {
      tone: 'quiet',
      eyebrow: DOCK.ownEyebrow,
      title: DOCK.noneTitle,
      display: false,
      line: '',
      items,
    };
  }
  if (target === undefined) {
    return { ...plain, eyebrow: DOCK.ownEyebrow, title: DOCK.allDoneTitle, line: '' };
  }
  if (isEnded(evening)) {
    return {
      ...plain,
      eyebrow: DOCK.ownEyebrow,
      title: DOCK.notPlayedTitle,
      line: target.line.name,
    };
  }
  if (target.line.state === 'onStage') {
    const after = placedOf(lines).find(({ line, index }) => line.own && index > target.index);

    return {
      ...plain,
      eyebrow: DOCK.afterEyebrow,
      title: after === undefined ? DOCK.noMoreTitle : after.line.name,
      line: after === undefined ? '' : toAheadLine(notDoneBefore(lines, after.index)),
    };
  }
  if (isRunning(evening) && target.line.state === 'next') {
    return {
      tone: 'call',
      eyebrow: DOCK.callEyebrow,
      title: DOCK.callTitle,
      display: true,
      line: DOCK.callLine,
      items,
    };
  }

  const before = lines[target.index - 1];

  return {
    ...plain,
    eyebrow: DOCK.waitEyebrow,
    title: before === undefined ? DOCK.firstTitle : toWaitTitle(before.name),
    line: target.line.name,
  };
};

export const followViewOf = (evening: MemberLiveEvening): FollowView => {
  const stops = stopsOf(evening);
  const focused = stops.find((stop) => stop.focused)?.key ?? '';

  return {
    head: headOf(evening),
    stops,
    focusKey: `${focused}:${evening.evening?.version ?? 0}`,
    dock: dockOf(evening),
  };
};
