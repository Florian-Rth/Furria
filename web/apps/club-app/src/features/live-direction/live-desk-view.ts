import type {
  KkLiveDeskCallTone,
  KkLiveDeskEffect,
  KkLiveDeskFact,
  KkLiveDeskMode,
  KkLiveDeskSegment,
  KkLiveDeskSegmentCell,
} from '@furria/ui/live-desk-types';
import {
  BADGES,
  CALL_KICKERS,
  CALL_TEXTS,
  EFFECT_HEADS,
  END_OF_EVENING,
  ENDED_BADGES,
  FINISH_LABEL,
  FIRST_EYEBROW,
  LAST_ON_STAGE_EYEBROW,
  NEXT_EYEBROW,
  NO_CALL_OPEN,
  NO_GROUP_META,
  NO_MORE_ACTS,
  NOBODY_ON_STAGE,
  NOT_LIVE_TITLE,
  NOTHING_PLACED,
  NOTHING_PLAYED,
  PHASE_EYEBROWS,
  REOPEN_EFFECT,
  STAGE_EYEBROW,
  STATUS_EYEBROW,
  toActCountMeta,
  toCallEffect,
  toDoneLabel,
  toMonitorsFact,
  toMonitorsStatus,
  toOpenLabel,
  toPlayedMeta,
  toPositionLabel,
  toProgressLabel,
  toRestAfterLabel,
  toSilentEffect,
  toStageEffect,
  toWaitingCallText,
  toWaitingKicker,
  WAITING_SENDING,
  WAITING_TITLES,
} from './live-direction-copy';
import { isRunning } from './live-direction-view';
import type { LiveDirectionEvent, LiveDirectionLine, LiveEvening, LiveLineState } from './schemas';

export interface DeskStatusView {
  mode: KkLiveDeskMode;
  badge: string;
  progress: string;
  facts: KkLiveDeskFact[];
}

export interface DeskNowView {
  mode: KkLiveDeskMode;
  eyebrow: string;
  position: string | null;
  title: string;
  meta: string;
  quiet: boolean;
  segments: KkLiveDeskSegmentCell[];
  doneLabel: string;
  restLabel: string;
}

export interface DeskCallView {
  tone: KkLiveDeskCallTone;
  text: string;
}

export interface DeskNextView {
  eyebrow: string;
  position: string | null;
  title: string;
  meta: string;
  quiet: boolean;
  call: DeskCallView;
  effectsLabel: string;
  effects: KkLiveDeskEffect[];
}

export interface DeskCallRowView {
  key: string;
  number: string | undefined;
  kicker: string | undefined;
  accent: boolean;
  title: string;
  meta: string | undefined;
  quiet: boolean;
}

export interface DeskWaitingRowView {
  key: string;
  title: string;
  meta: string;
}

export interface DeskView {
  status: DeskStatusView;
  now: DeskNowView;
  next: DeskNextView;
  calls: DeskCallRowView[];
  waiting: DeskWaitingRowView[];
  rowCalls: Map<number, DeskCallView>;
  goLabel: string;
}

type DeskStage =
  | { kind: 'idle' }
  | { kind: 'running'; evening: LiveEvening }
  | { kind: 'ended'; evening: LiveEvening };

type CallState =
  | { kind: 'called' }
  | { kind: 'waiting'; seconds: number }
  | { kind: 'atStart' }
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

const waitingSecondsOf = (event: LiveDirectionEvent, actId: number, now: number): number | null => {
  const push = event.waitingPushes.find(
    (candidate) => candidate.kind === 'call' && candidate.actId === actId,
  );

  return push === undefined
    ? null
    : Math.max(0, Math.ceil((Date.parse(push.dueAt) - now) / MS_PER_SECOND));
};

const callStateOf = (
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

const callViewOf = (state: CallState): DeskCallView => {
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
    case 'silent':
      return { tone: 'quiet', text: CALL_TEXTS.silent };
    case 'none':
      return { tone: 'quiet', text: CALL_TEXTS.none };
  }
};

const callKickerOf = (state: CallState): string => {
  switch (state.kind) {
    case 'called':
      return CALL_KICKERS.called;
    case 'waiting':
      return state.seconds > 0 ? toWaitingKicker(state.seconds) : CALL_KICKERS.sending;
    case 'atStart':
      return CALL_KICKERS.atStart;
    case 'silent':
    case 'none':
      return CALL_KICKERS.silent;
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

const countOf = (event: LiveDirectionEvent, states: readonly LiveLineState[]): number =>
  event.lines.filter((line) => states.includes(line.state)).length;

const statusOf = (event: LiveDirectionEvent, stage: DeskStage): DeskStatusView => {
  const total = event.lines.length;
  const stageLine = event.lines.find((line) => line.state === 'onStage');
  const facts: KkLiveDeskFact[] = [
    { key: 'monitors', icon: 'monitor', text: toMonitorsStatus(event.monitors.length) },
  ];

  switch (stage.kind) {
    case 'idle':
      return { mode: 'quiet', badge: BADGES.idle, progress: toActCountMeta(total), facts };
    case 'ended':
      return {
        mode: 'quiet',
        badge: stage.evening.trial ? ENDED_BADGES.trial : ENDED_BADGES.live,
        progress: toPlayedMeta(countOf(event, ['done', 'onStage']), total),
        facts,
      };
    case 'running':
      return {
        mode: modeOf(stage),
        badge: stage.evening.trial ? BADGES.trial : BADGES.live,
        progress:
          stageLine === undefined
            ? toActCountMeta(total)
            : toProgressLabel(positionOf(event, stageLine), total),
        facts,
      };
  }
};

const nowOf = (event: LiveDirectionEvent, stage: DeskStage): DeskNowView => {
  const open = countOf(event, ['next', 'coming']);
  const base = {
    mode: modeOf(stage),
    segments: segmentsOf(event, stage),
    doneLabel: toDoneLabel(countOf(event, ['done'])),
    restLabel: toOpenLabel(open),
  };
  const total = toActCountMeta(event.lines.length);

  if (stage.kind === 'ended') {
    const last = event.lines
      .filter((line) => line.state === 'done' || line.state === 'onStage')
      .at(-1);

    return {
      ...base,
      eyebrow: LAST_ON_STAGE_EYEBROW,
      position: last === undefined ? null : toPositionLabel(positionOf(event, last)),
      title: last?.name ?? NOTHING_PLAYED,
      meta: last === undefined ? total : metaOf(last),
      quiet: last === undefined,
    };
  }

  const stageLine = event.lines.find((line) => line.state === 'onStage');

  if (stage.kind === 'idle' || stageLine === undefined) {
    return {
      ...base,
      eyebrow: STAGE_EYEBROW,
      position: null,
      title: stage.kind === 'idle' ? NOT_LIVE_TITLE : NOBODY_ON_STAGE,
      meta: total,
      quiet: true,
    };
  }

  return {
    ...base,
    eyebrow: STAGE_EYEBROW,
    position: toPositionLabel(positionOf(event, stageLine)),
    title: stageLine.name,
    meta: metaOf(stageLine),
    quiet: false,
    restLabel: toRestAfterLabel(open),
  };
};

const effectsOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
): KkLiveDeskEffect[] => {
  const monitorsFact = toMonitorsFact(event.monitors.length);
  const callEffect = (line: LiveDirectionLine | undefined): KkLiveDeskEffect => {
    if (line === undefined) {
      return { key: 'call', icon: 'campaign', text: CALL_TEXTS.none };
    }

    return {
      key: 'call',
      icon: 'campaign',
      text: line.group === null ? toSilentEffect(line.name) : toCallEffect(line.group.name),
    };
  };

  switch (stage.kind) {
    case 'ended':
      return [{ key: 'reopen', icon: 'stepBack', text: REOPEN_EFFECT }];
    case 'idle':
      return target === undefined
        ? [{ key: 'empty', icon: 'list', text: NOTHING_PLACED }]
        : [callEffect(target)];
    case 'running':
      return target === undefined
        ? [{ key: 'end', icon: 'flag', text: END_OF_EVENING, fact: monitorsFact }]
        : [
            { key: 'stage', icon: 'stage', text: toStageEffect(target.name), fact: monitorsFact },
            callEffect(lineAfter(event, target)),
          ];
  }
};

const effectsLabelOf = (stage: DeskStage): string => EFFECT_HEADS[stage.kind];

const nextOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  call: CallState,
): DeskNextView => {
  const shared = {
    call: callViewOf(call),
    effectsLabel: effectsLabelOf(stage),
    effects: effectsOf(event, stage, target),
  };

  if (stage.kind === 'ended') {
    return {
      ...shared,
      eyebrow: STATUS_EYEBROW,
      position: null,
      title: PHASE_EYEBROWS[stage.evening.phase],
      meta: toPlayedMeta(countOf(event, ['done', 'onStage']), event.lines.length),
      quiet: false,
    };
  }

  const first = stage.kind === 'idle' || stage.evening.phase === 'beforeFirst';
  const eyebrow = first ? FIRST_EYEBROW : NEXT_EYEBROW;

  if (target === undefined) {
    return {
      ...shared,
      eyebrow,
      position: null,
      title: first ? NOTHING_PLACED : END_OF_EVENING,
      meta: NO_MORE_ACTS,
      quiet: true,
    };
  }

  return {
    ...shared,
    eyebrow,
    position: toPositionLabel(positionOf(event, target)),
    title: target.name,
    meta: metaOf(target),
    quiet: false,
  };
};

const callRowOf = (
  event: LiveDirectionEvent,
  line: LiveDirectionLine,
  kicker: string,
  accent: boolean,
): DeskCallRowView => ({
  key: String(line.actId),
  number: String(positionOf(event, line)),
  kicker,
  accent,
  title: line.group?.name ?? line.name,
  meta: line.group === null ? NO_GROUP_META : line.name,
  quiet: line.group === null,
});

const callsOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  call: CallState,
): DeskCallRowView[] => {
  if (target === undefined) {
    return [
      {
        key: 'none',
        number: undefined,
        kicker: undefined,
        accent: false,
        title: NO_CALL_OPEN,
        meta: undefined,
        quiet: true,
      },
    ];
  }
  const after = lineAfter(event, target);
  const accent = call.kind === 'called' || call.kind === 'waiting';
  const targetRow = callRowOf(event, target, callKickerOf(call), accent);

  if (after === undefined) {
    return [targetRow];
  }
  const afterKicker =
    stage.kind !== 'running'
      ? CALL_KICKERS.after
      : after.group === null
        ? CALL_KICKERS.silent
        : CALL_KICKERS.withNext;

  return [targetRow, callRowOf(event, after, afterKicker, false)];
};

const waitingOf = (event: LiveDirectionEvent, now: number): DeskWaitingRowView[] =>
  event.waitingPushes.map((push) => {
    const seconds = Math.ceil((Date.parse(push.dueAt) - now) / MS_PER_SECOND);
    const due = seconds > 0 ? toWaitingKicker(seconds).toLowerCase() : WAITING_SENDING;

    return {
      key: `${push.kind}:${push.actId}`,
      title: `${WAITING_TITLES[push.kind]} · ${push.actName}`,
      meta: [due, push.groupName ?? NO_GROUP_META].join(' · '),
    };
  });

const rowCallsOf = (
  event: LiveDirectionEvent,
  stage: DeskStage,
  target: LiveDirectionLine | undefined,
  call: CallState,
): Map<number, DeskCallView> => {
  const calls = new Map<number, DeskCallView>();

  if (stage.kind !== 'running' || target === undefined) {
    return calls;
  }
  calls.set(target.actId, callViewOf(call));
  const after = lineAfter(event, target);

  if (after !== undefined && after.group !== null) {
    calls.set(after.actId, { tone: 'quiet', text: CALL_TEXTS.withNext });
  }

  return calls;
};

const goLabelOf = (target: LiveDirectionLine | undefined): string => target?.name ?? FINISH_LABEL;

export const deskViewOf = (event: LiveDirectionEvent, now: number): DeskView => {
  const stage = stageOf(event.evening);
  const target = targetOf(event, stage);
  const call = callStateOf(event, stage, target, now);

  return {
    status: statusOf(event, stage),
    now: nowOf(event, stage),
    next: nextOf(event, stage, target, call),
    calls: callsOf(event, stage, target, call),
    waiting: waitingOf(event, now),
    rowCalls: rowCallsOf(event, stage, target, call),
    goLabel: goLabelOf(target),
  };
};
