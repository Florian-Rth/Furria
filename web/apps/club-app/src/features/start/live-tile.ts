import {
  END_OF_EVENING,
  EVENT_STATE_LABELS,
  NEXT_EYEBROW,
  PHASE_EYEBROWS,
  toEventDayLabel,
} from '@/features/live-direction/live-direction-copy';
import { OWN_CHIP, OWN_STATUS } from '@/features/live-follow/live-follow-copy';
import type {
  CurrentLive,
  CurrentLiveAct,
  CurrentLiveEvening,
} from '@/features/live-follow/schemas';

export interface LiveTileLine {
  key: string;
  title: string;
  meta: string;
}

export type LiveTileTarget = 'direction' | 'follow';

export interface LiveTileView {
  label: string;
  head: string;
  eventId: number;
  target: LiveTileTarget;
  lines: LiveTileLine[];
  calledOwn: boolean;
}

const LIVE_HEAD = 'LIVE';
const TRIAL_HEAD = 'PROBELAUF';
const DIRECTION_HEAD = 'LIVE-REGIE';
const LIVE_LABEL = 'Live';
const TRIAL_LABEL = 'Probelauf';
const DIRECTION_LABEL = 'Live-Regie';

const headOf = (live: CurrentLiveEvening): string =>
  `${live.trial ? TRIAL_HEAD : LIVE_HEAD} · ${live.title.toLocaleUpperCase('de-DE')}`;

const labelOf = (live: CurrentLiveEvening): string =>
  `${live.trial ? TRIAL_LABEL : LIVE_LABEL}: ${live.title}`;

const withOwn = (meta: string, act: CurrentLiveAct | null, ownMeta: string): string =>
  act?.own === true ? `${meta} · ${ownMeta}` : meta;

const liveLinesOf = (live: CurrentLiveEvening): LiveTileLine[] => {
  if (live.phase === 'beforeFirst') {
    return [
      {
        key: 'first',
        title: live.next?.name ?? END_OF_EVENING,
        meta: withOwn(PHASE_EYEBROWS.beforeFirst, live.next, OWN_STATUS.call),
      },
    ];
  }

  return [
    {
      key: 'stage',
      title: live.onStage?.name ?? END_OF_EVENING,
      meta: withOwn(PHASE_EYEBROWS.onStage, live.onStage, OWN_CHIP),
    },
    {
      key: 'next',
      title: live.next?.name ?? END_OF_EVENING,
      meta: withOwn(NEXT_EYEBROW, live.next, OWN_STATUS.call),
    },
  ];
};

export const liveTileOf = (
  current: CurrentLive | undefined,
  directs: boolean,
): LiveTileView | null => {
  const live = current?.live ?? null;

  if (live !== null) {
    return {
      label: labelOf(live),
      head: headOf(live),
      eventId: live.eventId,
      target: directs ? 'direction' : 'follow',
      lines: liveLinesOf(live),
      calledOwn: live.next?.own === true,
    };
  }

  const next = current?.nextToRun ?? null;

  if (next === null) {
    return null;
  }

  return {
    label: DIRECTION_LABEL,
    head: DIRECTION_HEAD,
    eventId: next.eventId,
    target: 'direction',
    lines: [
      {
        key: 'next',
        title: next.title,
        meta: `${toEventDayLabel(next.startsAt)} · ${EVENT_STATE_LABELS[next.state]}`,
      },
    ],
    calledOwn: false,
  };
};

export const showsLiveTile = (current: CurrentLive | undefined): boolean =>
  liveTileOf(current, false) !== null;
