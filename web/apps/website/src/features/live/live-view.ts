import { buildEventHref, selectEventsByDate } from '@/features/events/event-display';
import { deriveSalesStatusLabel } from '@/features/events/sales-status-display';
import { formatShortDate, formatWeekdayLong } from '@/lib/date';
import type { Event } from '@/lib/public-events/schemas';
import {
  AFTER_EYEBROW,
  BADGES,
  END_OF_EVENING,
  FOCUS_EYEBROWS,
  LAST_ON_STAGE,
  NEXT_EYEBROW,
  NO_GROUP_META,
  NOTHING_PLACED,
  NOTHING_PLAYED,
  toActCount,
  toPlayedMeta,
  toPosition,
} from './live-copy';
import type {
  LiveLineState,
  LiveMonitorPairing,
  PublicLiveEvening,
  PublicLiveLine,
} from './schemas';

export type LiveBadgeKind = keyof typeof BADGES;

export interface LiveBadgeView {
  kind: LiveBadgeKind;
  label: string;
}

export interface LiveActView {
  key: string;
  number: number;
  name: string;
  meta: string;
  state: LiveLineState;
}

export interface LiveFocusView {
  eyebrow: string;
  number: number | null;
  title: string;
  meta: string;
  live: boolean;
}

export interface LiveNextView {
  eyebrow: string;
  act: LiveActView | null;
}

export interface LiveRunView {
  done: LiveActView[];
  focus: LiveFocusView;
  next: LiveNextView | null;
  rest: LiveActView[];
}

export interface LiveSegmentView {
  key: string;
  state: LiveLineState;
}

export interface LiveProgressView {
  label: string;
  segments: LiveSegmentView[];
}

export interface MonitorCallView {
  act: LiveActView | null;
  nextCall: { name: string; when: string } | null;
}

export interface MonitorRailRow {
  act: LiveActView;
  faded: boolean;
}

export interface MonitorRailView {
  before: MonitorRailRow[];
  focus: LiveFocusView;
  next: { act: LiveActView; label: string } | null;
  after: MonitorRailRow[];
}

export interface MonitorFollowingView {
  next: string;
  after: string | null;
}

export interface ComingEventView {
  key: string;
  href: string;
  weekday: string;
  date: string;
  title: string;
  status: string;
}

const RAIL_BEFORE_COUNT = 2;
const RAIL_AFTER_COUNT = 3;
const COMING_EVENTS_COUNT = 3;
const WEEKDAY_LETTERS = 2;

const isRunning = ({ phase }: PublicLiveEvening): boolean =>
  phase === 'beforeFirst' || phase === 'onStage';

const isEnded = ({ phase }: PublicLiveEvening): boolean =>
  phase === 'finished' || phase === 'endedEarly';

const actOf = (line: PublicLiveLine, index: number): LiveActView => ({
  key: String(line.actId),
  number: index + 1,
  name: line.name,
  meta: line.groupName ?? NO_GROUP_META,
  state: line.state,
});

const actsOf = ({ lines }: PublicLiveEvening): LiveActView[] => lines.map(actOf);

const playedOf = (acts: readonly LiveActView[]): LiveActView[] =>
  acts.filter((act) => act.state === 'done' || act.state === 'onStage');

export const liveBadgeOf = (evening: PublicLiveEvening): LiveBadgeView => {
  if (isEnded(evening)) {
    return { kind: 'ended', label: BADGES.ended };
  }
  if (evening.phase === null) {
    return { kind: 'waiting', label: BADGES.waiting };
  }

  return evening.trial
    ? { kind: 'trial', label: BADGES.trial }
    : { kind: 'live', label: BADGES.live };
};

export const liveProgressOf = (evening: PublicLiveEvening): LiveProgressView => {
  const acts = actsOf(evening);
  const onStage = acts.find((act) => act.state === 'onStage');
  const segments = acts.map((act) => ({ key: act.key, state: act.state }));

  if (isEnded(evening)) {
    return { label: toPlayedMeta(playedOf(acts).length, acts.length), segments };
  }
  if (onStage !== undefined) {
    return { label: toPosition(onStage.number, acts.length), segments };
  }

  return { label: toActCount(acts.length), segments };
};

const endedFocusOf = (evening: PublicLiveEvening, acts: readonly LiveActView[]): LiveFocusView => {
  const played = playedOf(acts);
  const last = played.at(-1);

  return {
    eyebrow: FOCUS_EYEBROWS[evening.phase ?? 'finished'],
    number: last?.number ?? null,
    title: last?.name ?? NOTHING_PLAYED,
    meta: `${LAST_ON_STAGE} · ${toPlayedMeta(played.length, acts.length)}`,
    live: false,
  };
};

const focusActOf = (acts: readonly LiveActView[]): LiveActView | undefined =>
  acts.find((act) => act.state === 'onStage') ?? acts[0];

const focusOf = (evening: PublicLiveEvening, acts: readonly LiveActView[]): LiveFocusView => {
  if (isEnded(evening)) {
    return endedFocusOf(evening, acts);
  }
  const focus = focusActOf(acts);
  const onStage = focus?.state === 'onStage';

  return {
    eyebrow: FOCUS_EYEBROWS[evening.phase ?? 'waiting'],
    number: focus?.number ?? null,
    title: focus?.name ?? NOTHING_PLACED,
    meta: focus?.meta ?? NO_GROUP_META,
    live: onStage,
  };
};

const focusIndexOf = (evening: PublicLiveEvening, acts: readonly LiveActView[]): number => {
  if (isEnded(evening)) {
    return acts.length;
  }
  const focus = focusActOf(acts);

  return focus === undefined ? acts.length : focus.number - 1;
};

export const liveRunOf = (evening: PublicLiveEvening): LiveRunView => {
  const acts = actsOf(evening);
  const focusIndex = focusIndexOf(evening, acts);
  const ended = isEnded(evening);
  const nextAct = acts[focusIndex + 1] ?? null;
  const onStage = acts[focusIndex]?.state === 'onStage';

  return {
    done: ended ? playedOf(acts) : acts.slice(0, focusIndex),
    focus: focusOf(evening, acts),
    next: ended ? null : { eyebrow: onStage ? NEXT_EYEBROW : AFTER_EYEBROW, act: nextAct },
    rest: ended
      ? acts.filter((act) => act.state === 'coming' || act.state === 'next')
      : acts.slice(focusIndex + 2),
  };
};

export const monitorRailOf = (evening: PublicLiveEvening): MonitorRailView => {
  const run = liveRunOf(evening);

  const passed = isEnded(evening) ? run.done.slice(0, -1) : run.done;
  const before = passed.slice(-RAIL_BEFORE_COUNT);
  const after = run.rest.slice(0, RAIL_AFTER_COUNT);
  const moreBefore = passed.length > RAIL_BEFORE_COUNT;
  const moreAfter = run.rest.length > RAIL_AFTER_COUNT;

  return {
    before: before.map((act, index) => ({ act, faded: moreBefore && index === 0 })),
    focus: run.focus,
    next: run.next?.act ? { act: run.next.act, label: run.next.eyebrow } : null,
    after: after.map((act, index) => ({ act, faded: moreAfter && index === after.length - 1 })),
  };
};

export const monitorCallOf = (evening: PublicLiveEvening): MonitorCallView => {
  const acts = actsOf(evening);
  const called = isRunning(evening) ? acts.find((act) => act.state === 'next') : undefined;
  const following = called === undefined ? undefined : acts[called.number];

  return {
    act: called ?? null,
    nextCall:
      called === undefined || following === undefined
        ? null
        : { name: following.name, when: called.name },
  };
};

export const monitorFollowingOf = (evening: PublicLiveEvening): MonitorFollowingView => {
  const run = liveRunOf(evening);

  return { next: run.next?.act?.name ?? END_OF_EVENING, after: run.rest[0]?.name ?? null };
};

export const stageActIdOf = (evening: PublicLiveEvening | null): number | null =>
  evening?.phase === 'onStage'
    ? (evening.lines.find((line) => line.state === 'onStage')?.actId ?? null)
    : null;

export const liveDateOf = ({ startsAt }: PublicLiveEvening): string =>
  `${formatWeekdayLong(startsAt).slice(0, WEEKDAY_LETTERS)} ${formatShortDate(startsAt)}`;

const PAIRING_CODE_HALF = 3;

export const pairingCodeOf = ({ code }: LiveMonitorPairing): string =>
  `${code.slice(0, PAIRING_CODE_HALF)} ${code.slice(PAIRING_CODE_HALF)}`;

export const comingEventsOf = (
  evening: PublicLiveEvening,
  events: readonly Event[],
): ComingEventView[] =>
  selectEventsByDate([...events])
    .filter(
      (event) =>
        event.eventId !== evening.eventId &&
        event.status !== 'cancelled' &&
        event.startsAt.localeCompare(evening.startsAt) > 0,
    )
    .slice(0, COMING_EVENTS_COUNT)
    .map((event) => ({
      key: String(event.eventId),
      href: buildEventHref(event),
      weekday: formatWeekdayLong(event.startsAt).slice(0, WEEKDAY_LETTERS),
      date: formatShortDate(event.startsAt),
      title: event.title,
      status: deriveSalesStatusLabel(event),
    }));
