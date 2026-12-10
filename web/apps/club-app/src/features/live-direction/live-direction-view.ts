import type { KkLiveNowMode } from '@furria/ui/KkLiveNow';
import {
  AFTER_FIRST_EYEBROW,
  BADGES,
  END_OF_EVENING,
  IDLE_EYEBROW,
  LAST_ON_STAGE_EYEBROW,
  LINE_ASIDES,
  NEXT_EYEBROW,
  NO_GROUP_META,
  NOTHING_PLACED,
  NOTHING_PLAYED,
  PHASE_EYEBROWS,
  STATUS_EYEBROW,
  toActCountMeta,
  toPlayedMeta,
  toWaitingMeta,
  WAITING_SENDING,
  WAITING_TITLES,
} from './live-direction-copy';
import type {
  LiveDirectionEvent,
  LiveDirectionEventSummary,
  LiveDirectionLine,
  LiveEvening,
  LiveLineState,
} from './schemas';

export interface NowView {
  mode: KkLiveNowMode;
  badge: string;
  eyebrow: string;
  title: string;
  meta: string;
  nextLabel: string;
  nextTitle: string;
}

export interface OrderLineView {
  actId: number;
  number: number;
  title: string;
  meta: string;
  state: LiveLineState;
  aside: string | null;
}

export interface WaitingLineView {
  key: string;
  title: string;
  meta: string;
}

export const isRunning = (evening: LiveEvening | null): evening is LiveEvening =>
  evening !== null && (evening.phase === 'beforeFirst' || evening.phase === 'onStage');

const groupMetaOf = (line: LiveDirectionLine | undefined): string =>
  line?.group?.name ?? NO_GROUP_META;

const runningModeOf = (evening: LiveEvening): KkLiveNowMode => (evening.trial ? 'trial' : 'live');

const runningBadgeOf = (evening: LiveEvening): string =>
  evening.trial ? BADGES.trial : BADGES.live;

const idleNowOf = (lines: readonly LiveDirectionLine[]): NowView => ({
  mode: 'quiet',
  badge: BADGES.idle,
  eyebrow: IDLE_EYEBROW,
  title: lines[0]?.name ?? NOTHING_PLACED,
  meta: toActCountMeta(lines.length),
  nextLabel: AFTER_FIRST_EYEBROW,
  nextTitle: lines[1]?.name ?? END_OF_EVENING,
});

const endedNowOf = (evening: LiveEvening, lines: readonly LiveDirectionLine[]): NowView => {
  const played = lines.filter((line) => line.state === 'done' || line.state === 'onStage');
  const last = played.at(-1);

  return {
    mode: 'quiet',
    badge: evening.trial ? `${BADGES.trial} · ${BADGES.ended}` : BADGES.ended,
    eyebrow: LAST_ON_STAGE_EYEBROW,
    title: last?.name ?? NOTHING_PLAYED,
    meta: toPlayedMeta(played.length, lines.length),
    nextLabel: STATUS_EYEBROW,
    nextTitle: PHASE_EYEBROWS[evening.phase],
  };
};

export const nowViewOf = ({ evening, lines }: LiveDirectionEvent): NowView => {
  if (evening === null) {
    return idleNowOf(lines);
  }
  if (!isRunning(evening)) {
    return endedNowOf(evening, lines);
  }

  const stage = lines.find((line) => line.state === 'onStage');
  const next = lines.find((line) => line.state === 'next');
  const afterNext = next === undefined ? undefined : lines[lines.indexOf(next) + 1];
  const shown = evening.phase === 'onStage' ? stage : next;
  const following = evening.phase === 'onStage' ? next : afterNext;

  return {
    mode: runningModeOf(evening),
    badge: runningBadgeOf(evening),
    eyebrow: PHASE_EYEBROWS[evening.phase],
    title: shown?.name ?? NOTHING_PLACED,
    meta: groupMetaOf(shown),
    nextLabel: evening.phase === 'onStage' ? NEXT_EYEBROW : AFTER_FIRST_EYEBROW,
    nextTitle: following?.name ?? END_OF_EVENING,
  };
};

export const hasNextAct = (lines: readonly LiveDirectionLine[]): boolean =>
  lines.some((line) => line.state === 'next');

export const orderLinesOf = (lines: readonly LiveDirectionLine[]): OrderLineView[] =>
  lines.map((line, index) => ({
    actId: line.actId,
    number: index + 1,
    title: line.name,
    meta: groupMetaOf(line),
    state: line.state,
    aside: LINE_ASIDES[line.state],
  }));

const MS_PER_SECOND = 1000;

export const waitingLinesOf = (read: LiveDirectionEvent, now: number): WaitingLineView[] =>
  read.waitingPushes.map((push) => {
    const act = read.lines.find((line) => line.actId === push.actId);
    const seconds = Math.ceil((Date.parse(push.dueAt) - now) / MS_PER_SECOND);

    return {
      key: `${push.kind}:${push.actId}`,
      title:
        act === undefined
          ? WAITING_TITLES[push.kind]
          : `${WAITING_TITLES[push.kind]} · ${act.name}`,
      meta: seconds > 0 ? `${groupMetaOf(act)} · ${toWaitingMeta(seconds)}` : WAITING_SENDING,
    };
  });

export type ListSectionKey = 'live' | 'coming' | 'past';

export interface ListSection {
  key: ListSectionKey;
  events: LiveDirectionEventSummary[];
}

const sectionOf = (event: LiveDirectionEventSummary, todayStart: number): ListSectionKey => {
  if (event.state === 'live' || event.state === 'trialLive') {
    return 'live';
  }

  return Date.parse(event.startsAt) >= todayStart ? 'coming' : 'past';
};

const SECTION_ORDER: readonly ListSectionKey[] = ['live', 'coming', 'past'];

export const listSectionsOf = (
  events: readonly LiveDirectionEventSummary[],
  todayStart: number,
): ListSection[] =>
  SECTION_ORDER.map((key) => ({
    key,
    events: events.filter((event) => sectionOf(event, todayStart) === key),
  })).filter((section) => section.events.length > 0);

export type EventLineState = 'plain' | 'live' | 'dimmed';

export const eventLineStateOf = (state: LiveDirectionEventSummary['state']): EventLineState => {
  if (state === 'live' || state === 'trialLive') {
    return 'live';
  }

  return state === 'noOrder' || state === 'cancelled' ? 'dimmed' : 'plain';
};

export type OrderLineState = 'plain' | 'live' | 'read';

const ORDER_LINE_STATES: Record<LiveLineState, OrderLineState> = {
  done: 'read',
  onStage: 'live',
  next: 'plain',
  coming: 'plain',
};

export const orderLineStateOf = (state: LiveLineState): OrderLineState => ORDER_LINE_STATES[state];
