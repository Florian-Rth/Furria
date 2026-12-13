import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import { findingsOfLine } from '@/features/running-order/running-order-review';
import type { LineKey } from '@/features/running-order/schemas';
import type { DraftLine, ReviewFinding, RunningOrderDraft } from '@/features/running-order/types';
import { LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { isNotFoundError } from '@/lib/query-error';
import { toPlayedFoldLabel } from './live-direction-copy';
import { isPlayedState } from './live-order';
import type {
  AddableAct,
  LiveDirectionEvent,
  LiveDirectionEventSummary,
  LiveDirectionLine,
  LiveEvening,
  LiveLineState,
} from './schemas';

export const isRunning = (evening: LiveEvening | null): evening is LiveEvening =>
  evening !== null && (evening.phase === 'beforeFirst' || evening.phase === 'onStage');

export const isEndedTrial = (evening: LiveEvening | null): boolean =>
  evening?.trial === true && !isRunning(evening);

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

export type EventLineState = 'plain' | 'dimmed';

export const eventLineStateOf = (state: LiveDirectionEventSummary['state']): EventLineState =>
  state === 'noOrder' || state === 'cancelled' ? 'dimmed' : 'plain';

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
      state: (line.act.actId === null ? undefined : states.get(line.act.actId)) ?? 'coming',
      severity: severityOf(findings, line.key),
    }),
  );

  return {
    played: rows.filter((row) => isPlayedState(row.state)),
    upcoming: rows.filter((row) => !isPlayedState(row.state)),
  };
};

export interface PlayedFold {
  done: LiveRowView[];
  onStage: LiveRowView | undefined;
  label: string | null;
}

export const playedFoldOf = (played: readonly LiveRowView[]): PlayedFold => {
  const done = played.filter((row) => row.state === 'done');
  const first = done.at(0);
  const last = done.at(-1);

  return {
    done,
    onStage: played.find((row) => row.state === 'onStage'),
    label:
      first === undefined || last === undefined
        ? null
        : toPlayedFoldLabel(first.index + 1, last.index + 1, done.length),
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
