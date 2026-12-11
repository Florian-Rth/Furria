import type { KkDenseFacet } from '@furria/ui/facet-pieces';
import type { KkLiveNowMode } from '@furria/ui/KkLiveNow';
import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import { findingsOfLine } from '@/features/running-order/running-order-review';
import type { LineKey } from '@/features/running-order/schemas';
import type { DraftLine, ReviewFinding, RunningOrderDraft } from '@/features/running-order/types';
import { LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { isNotFoundError } from '@/lib/query-error';
import {
  AFTER_FIRST_EYEBROW,
  BADGES,
  END_OF_EVENING,
  IDLE_EYEBROW,
  LAST_ON_STAGE_EYEBROW,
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
import { isPlayedState } from './live-order';
import type {
  AddableAct,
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

export interface WaitingLineView {
  key: string;
  title: string;
  meta: KkDenseFacet[];
}

export interface LiveNowLine {
  name: string;
  group: { name: string } | null;
  state: LiveLineState;
}

export interface LiveNowRead {
  evening: LiveEvening | null;
  lines: readonly LiveNowLine[];
}

export const isRunning = (evening: LiveEvening | null): evening is LiveEvening =>
  evening !== null && (evening.phase === 'beforeFirst' || evening.phase === 'onStage');

export const isEndedTrial = (evening: LiveEvening | null): boolean =>
  evening?.trial === true && !isRunning(evening);

const groupMetaOf = (line: LiveNowLine | undefined): string => line?.group?.name ?? NO_GROUP_META;

const runningModeOf = (evening: LiveEvening): KkLiveNowMode => (evening.trial ? 'trial' : 'live');

const runningBadgeOf = (evening: LiveEvening): string =>
  evening.trial ? BADGES.trial : BADGES.live;

const idleNowOf = (lines: readonly LiveNowLine[]): NowView => ({
  mode: 'quiet',
  badge: BADGES.idle,
  eyebrow: IDLE_EYEBROW,
  title: lines[0]?.name ?? NOTHING_PLACED,
  meta: toActCountMeta(lines.length),
  nextLabel: AFTER_FIRST_EYEBROW,
  nextTitle: lines[1]?.name ?? END_OF_EVENING,
});

const endedNowOf = (evening: LiveEvening, lines: readonly LiveNowLine[]): NowView => {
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

export const nowViewOf = ({ evening, lines }: LiveNowRead): NowView => {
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

const MS_PER_SECOND = 1000;

export const waitingLinesOf = (read: LiveDirectionEvent, now: number): WaitingLineView[] =>
  read.waitingPushes.map((push) => {
    const seconds = Math.ceil((Date.parse(push.dueAt) - now) / MS_PER_SECOND);
    const groupMeta = push.groupName ?? NO_GROUP_META;

    return {
      key: `${push.kind}:${push.actId}`,
      title: `${WAITING_TITLES[push.kind]} · ${push.actName}`,
      meta:
        seconds > 0
          ? [{ text: toWaitingMeta(seconds) }, { text: groupMeta, truncates: true }]
          : [{ text: WAITING_SENDING }],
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

export type LiveRowSeverity = 'conflict' | 'hint';

export interface LiveRowView {
  key: LineKey;
  line: DraftLine;
  index: number;
  state: LiveLineState;
  severity: LiveRowSeverity | null;
}

export interface LiveRowsView {
  played: LiveRowView[];
  upcoming: LiveRowView[];
}

const severityOf = (findings: readonly ReviewFinding[], key: LineKey): LiveRowSeverity | null => {
  const touching = findingsOfLine(findings, key);

  if (touching.some((finding) => finding.severity === 'conflict')) {
    return 'conflict';
  }

  return touching.length > 0 ? 'hint' : null;
};

export const liveRowsOf = (
  draft: RunningOrderDraft,
  lines: readonly LiveDirectionLine[],
  findings: readonly ReviewFinding[],
): LiveRowsView => {
  const states = new Map(lines.map((line) => [line.actId, line.state]));
  const rows = draft.lines.map(
    (line, index): LiveRowView => ({
      key: line.key,
      line,
      index,
      state: states.get(line.act.actId) ?? 'coming',
      severity: severityOf(findings, line.key),
    }),
  );

  return {
    played: rows.filter((row) => isPlayedState(row.state)),
    upcoming: rows.filter((row) => !isPlayedState(row.state)),
  };
};

export type AddSectionKey = 'acts' | 'points';

export interface AddSection {
  key: AddSectionKey;
  acts: AddableAct[];
}

const ADD_SECTION_ORDER: readonly AddSectionKey[] = ['acts', 'points'];

const addSectionOf = (act: AddableAct): AddSectionKey => (act.group === null ? 'points' : 'acts');

export const addSectionsOf = (acts: readonly AddableAct[]): AddSection[] =>
  ADD_SECTION_ORDER.map((key) => ({
    key,
    acts: acts.filter((act) => addSectionOf(act) === key),
  })).filter((section) => section.acts.length > 0);

export const deskOriginOf = (
  event: LiveDirectionEvent | undefined,
  eventId: number,
): KkScreenOrigin => ({
  label: event?.title ?? LIVE_DIRECTION_TITLE,
  to: '/live-direction/$eventId',
  params: { eventId: String(eventId) },
});

export type LiveDeskRead =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed' }
  | { kind: 'shown'; event: LiveDirectionEvent };

export const liveDeskReadOf = (
  event: LiveDirectionEvent | undefined,
  error: Error | null,
): LiveDeskRead => {
  if (event !== undefined) {
    return { kind: 'shown', event };
  }
  if (isNotFoundError(error)) {
    return { kind: 'missing' };
  }

  return error === null ? { kind: 'loading' } : { kind: 'failed' };
};
