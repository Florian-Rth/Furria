import type {
  KkLiveDeskCall,
  KkLiveDeskMode,
  KkLiveDeskSegment,
  KkLiveDeskSegmentCell,
} from '@furria/ui/live-desk-types';
import {
  AFTER_EYEBROW,
  BADGES,
  CALL_TEXTS,
  END_OF_EVENING,
  ENDED_BADGES,
  FINISH_LABEL,
  FIRST_EYEBROW,
  LAST_ON_STAGE_EYEBROW,
  NEXT_EYEBROW,
  NO_GROUP_META,
  NO_MORE_ACTS,
  NOBODY_ON_STAGE,
  NOTHING_PLACED,
  NOTHING_PLAYED,
  PHASE_EYEBROWS,
  STAGE_EYEBROW,
  STATUS_EYEBROW,
  toActsMeta,
  toAfterCallDetail,
  toAfterDetail,
  toMonitorsFact,
  toPlayedMeta,
  toProgressLabel,
  toProgressShort,
  toWaitingCallText,
} from './live-direction-copy';
import { isRunning } from './live-direction-view';
import type { LiveDirectionEvent, LiveDirectionLine, LiveEvening, LiveLineState } from './schemas';

export interface DeskStatusView {
  mode: KkLiveDeskMode;
  badge: string;
  progress: string;
  progressShort: string;
  segments: KkLiveDeskSegmentCell[];
  monitorLabel: string;
  monitorShort: string;
}

export interface DeskCardView {
  eyebrow: string;
  title: string;
  meta: string;
  quiet: boolean;
}

export interface DeskNowView extends DeskCardView {
  mode: KkLiveDeskMode;
  call: KkLiveDeskCall | null;
}

export interface DeskNextView extends DeskCardView {
  call: KkLiveDeskCall;
}

export interface DeskRowCall {
  actId: number;
  call: KkLiveDeskCall;
}

export interface DeskView {
  status: DeskStatusView;
  now: DeskNowView;
  next: DeskNextView;
  rowCall: DeskRowCall | null;
  goLabel: string;
  goDetail: string | null;
}

type DeskStage =
  | { kind: 'idle' }
  | { kind: 'running'; evening: LiveEvening }
  | { kind: 'ended'; evening: LiveEvening };

type CallState =
  | { kind: 'called' }
  | { kind: 'waiting'; seconds: number }
  | { kind: 'atStart' }
  | { kind: 'withNext' }
  | { kind: 'silent' }
  | { kind: 'none' };

const MS_PER_SECOND = 1000;

const stageOf = (evening: LiveEvening | null): DeskStage => {
  if (evening === null) {
    return { kind: 'idle' };
  }

  return isRunning(evening) ? { kind: 'running', evening } : { kind: 'ended', evening };
};

const modeOf = (stage: DeskStage): KkLiveDeskMode => {
  if (stage.kind !== 'running') {
    return 'quiet';
  }

  return stage.evening.trial ? 'trial' : 'live';
};

const metaOf = (line: LiveDirectionLine): string =>
  line.group === null
    ? NO_GROUP_META
    : [line.group.name, line.actKind?.name].filter((part) => part !== undefined).join(' · ');

const positionOf = (event: LiveDirectionEvent, line: LiveDirectionLine): number =>
  event.lines.indexOf(line) + 1;

const lineAfter = (
  event: LiveDirectionEvent,
  line: LiveDirectionLine | undefined,
): LiveDirectionLine | undefined =>
  line === undefined ? undefined : event.lines[event.lines.indexOf(line) + 1];

const targetOf = (event: LiveDirectionEvent, stage: DeskStage): LiveDirectionLine | undefined => {
  switch (stage.kind) {
    case 'idle':
      return event.lines[0];
    case 'running':
      return event.lines.find((line) => line.state === 'next');
    case 'ended':
      return undefined;
  }
};

const isBeforeFirst = (stage: DeskStage): boolean =>
  stage.kind === 'idle' || (stage.kind === 'running' && stage.evening.phase === 'beforeFirst');

const waitingSecondsOf = (event: LiveDirectionEvent, actId: number, now: number): number | null => {
  const push = event.waitingPushes.find(
    (candidate) => candidate.kind === 'call' && candidate.actId === actId,
  );

  return push === undefined
    ? null
    : Math.max(0, Math.ceil((Date.parse(push.dueAt) - now) / MS_PER_SECOND));
};

const targetCallOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  now: number,
): CallState => {
  if (target === undefined || stage.kind === 'ended') {
    return { kind: 'none' };
  }
  if (target.group === null) {
    return { kind: 'silent' };
  }
  if (stage.kind === 'idle') {
    return { kind: 'atStart' };
  }
  const seconds = waitingSecondsOf(event, target.actId, now);

  return seconds === null ? { kind: 'called' } : { kind: 'waiting', seconds };
};

const laterCallOf = (line: LiveDirectionLine | undefined): CallState => {
  if (line === undefined) {
    return { kind: 'none' };
  }

  return line.group === null ? { kind: 'silent' } : { kind: 'withNext' };
};

const callOf = (state: CallState): KkLiveDeskCall => {
  switch (state.kind) {
    case 'called':
      return { tone: 'called', text: CALL_TEXTS.called };
    case 'waiting':
      return {
        tone: 'waiting',
        text: state.seconds > 0 ? toWaitingCallText(state.seconds) : CALL_TEXTS.sending,
      };
    case 'atStart':
      return { tone: 'quiet', text: CALL_TEXTS.atStart };
    case 'withNext':
      return { tone: 'quiet', text: CALL_TEXTS.withNext };
    case 'silent':
      return { tone: 'quiet', text: CALL_TEXTS.silent };
    case 'none':
      return { tone: 'quiet', text: CALL_TEXTS.none };
  }
};

const SEGMENTS: Record<LiveLineState, KkLiveDeskSegment> = {
  done: 'done',
  onStage: 'now',
  next: 'next',
  coming: 'coming',
};

const segmentsOf = (event: LiveDirectionEvent, stage: DeskStage): KkLiveDeskSegmentCell[] =>
  event.lines.map((line) => ({
    key: String(line.actId),
    state: line.state === 'next' && stage.kind !== 'running' ? 'coming' : SEGMENTS[line.state],
  }));

const playedCountOf = (event: LiveDirectionEvent): number =>
  event.lines.filter((line) => line.state === 'done' || line.state === 'onStage').length;

const progressOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
): Pick<DeskStatusView, 'progress' | 'progressShort'> => {
  const total = event.lines.length;
  const stageLine = event.lines.find((line) => line.state === 'onStage');

  if (stage.kind === 'ended') {
    const played = playedCountOf(event);

    return { progress: toPlayedMeta(played, total), progressShort: toProgressShort(played, total) };
  }
  if (stage.kind === 'idle' || stageLine === undefined) {
    return { progress: toActsMeta(total), progressShort: toActsMeta(total) };
  }
  const position = positionOf(event, stageLine);

  return {
    progress: toProgressLabel(position, total),
    progressShort: toProgressShort(position, total),
  };
};

const badgeOf = (stage: DeskStage): string => {
  switch (stage.kind) {
    case 'idle':
      return BADGES.idle;
    case 'ended':
      return stage.evening.trial ? ENDED_BADGES.trial : ENDED_BADGES.live;
    case 'running':
      return stage.evening.trial ? BADGES.trial : BADGES.live;
  }
};

const statusOf = (event: LiveDirectionEvent, stage: DeskStage): DeskStatusView => ({
  mode: modeOf(stage),
  badge: badgeOf(stage),
  ...progressOf(event, stage),
  segments: segmentsOf(event, stage),
  monitorLabel: toMonitorsFact(event.monitors.length),
  monitorShort: String(event.monitors.length),
});

const cardOf = (
  eyebrow: string,
  line: LiveDirectionLine | undefined,
  empty: string,
): DeskCardView =>
  line === undefined
    ? { eyebrow, title: empty, meta: '', quiet: true }
    : { eyebrow, title: line.name, meta: metaOf(line), quiet: false };

const nowOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  call: CallState,
): DeskNowView => {
  const mode = modeOf(stage);

  if (stage.kind === 'ended') {
    const last = event.lines
      .filter((line) => line.state === 'done' || line.state === 'onStage')
      .at(-1);

    return { mode, call: null, ...cardOf(LAST_ON_STAGE_EYEBROW, last, NOTHING_PLAYED) };
  }
  if (isBeforeFirst(stage)) {
    const card = cardOf(FIRST_EYEBROW, target, NOTHING_PLACED);

    return { mode, call: target === undefined ? null : callOf(call), ...card };
  }
  const stageLine = event.lines.find((line) => line.state === 'onStage');

  return { mode, call: null, ...cardOf(STAGE_EYEBROW, stageLine, NOBODY_ON_STAGE) };
};

const nextOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  call: CallState,
): DeskNextView => {
  if (stage.kind === 'ended') {
    return {
      eyebrow: STATUS_EYEBROW,
      title: PHASE_EYEBROWS[stage.evening.phase],
      meta: toPlayedMeta(playedCountOf(event), event.lines.length),
      quiet: false,
      call: callOf({ kind: 'none' }),
    };
  }
  if (isBeforeFirst(stage)) {
    const after = lineAfter(event, target);

    return { ...cardOf(AFTER_EYEBROW, after, NO_MORE_ACTS), call: callOf(laterCallOf(after)) };
  }

  return { ...cardOf(NEXT_EYEBROW, target, END_OF_EVENING), call: callOf(call) };
};

const rowCallOf = (
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  call: CallState,
): DeskRowCall | null =>
  stage.kind !== 'running' || target === undefined
    ? null
    : { actId: target.actId, call: callOf(call) };

const goDetailOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
): string | null => {
  const after =
    stage.kind === 'running' && !isBeforeFirst(stage) ? lineAfter(event, target) : undefined;

  if (after === undefined) {
    return null;
  }

  return after.group === null ? toAfterDetail(after.name) : toAfterCallDetail(after.name);
};

export const deskViewOf = (event: LiveDirectionEvent, now: number): DeskView => {
  const stage = stageOf(event.evening);
  const target = targetOf(event, stage);
  const call = targetCallOf(event, stage, target, now);

  return {
    status: statusOf(event, stage),
    now: nowOf(event, stage, target, call),
    next: nextOf(event, stage, target, call),
    rowCall: rowCallOf(stage, target, call),
    goLabel: target?.name ?? FINISH_LABEL,
    goDetail: goDetailOf(event, stage, target),
  };
};
