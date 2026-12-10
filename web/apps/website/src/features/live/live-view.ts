import type { KkLiveNowMode } from '@furria/ui/KkLiveNow';
import { formatClockTime, formatWeekdayAndFullDate } from '@/lib/date';
import {
  AFTER_EYEBROW,
  BADGES,
  END_OF_EVENING,
  FIRST_EYEBROW,
  LAST_EYEBROW,
  NEXT_EYEBROW,
  NO_GROUP_META,
  NOTHING_PLACED,
  NOTHING_PLAYED,
  ORDER_FACTS,
  PHASE_EYEBROWS,
  STATUS_EYEBROW,
  toActCountMeta,
  toPlayedMeta,
} from './live-copy';
import type {
  LiveLineState,
  LiveMonitorPairing,
  PublicLiveEvening,
  PublicLiveLine,
} from './schemas';

export interface LiveNowView {
  mode: KkLiveNowMode;
  badge: string;
  eyebrow: string;
  title: string;
  meta: string;
  nextLabel: string;
  nextTitle: string;
}

export interface LiveOrderRowView {
  key: string;
  number: number;
  name: string;
  meta: string;
  state: LiveLineState;
  fact: string | null;
}

export interface MonitorActView {
  key: string;
  name: string;
  meta: string;
}

export interface MonitorStageView {
  eyebrow: string;
  title: string;
  meta: string;
  call: MonitorActView | null;
  upcoming: MonitorActView[];
}

const MONITOR_UPCOMING_COUNT = 3;

const groupMetaOf = (line: PublicLiveLine | undefined): string => line?.groupName ?? NO_GROUP_META;

const lineIn = (evening: PublicLiveEvening, state: LiveLineState): PublicLiveLine | undefined =>
  evening.lines.find((line) => line.state === state);

const lineAfter = (
  evening: PublicLiveEvening,
  line: PublicLiveLine | undefined,
): PublicLiveLine | undefined =>
  line === undefined ? undefined : evening.lines[evening.lines.indexOf(line) + 1];

const isRunning = (evening: PublicLiveEvening): boolean =>
  evening.phase === 'beforeFirst' || evening.phase === 'onStage';

const shownOf = (evening: PublicLiveEvening): PublicLiveLine | undefined =>
  evening.phase === 'onStage' ? lineIn(evening, 'onStage') : lineIn(evening, 'next');

const waitingNowOf = ({ lines }: PublicLiveEvening): LiveNowView => ({
  mode: 'quiet',
  badge: BADGES.waiting,
  eyebrow: FIRST_EYEBROW,
  title: lines[0]?.name ?? NOTHING_PLACED,
  meta: toActCountMeta(lines.length),
  nextLabel: AFTER_EYEBROW,
  nextTitle: lines[1]?.name ?? END_OF_EVENING,
});

const endedNowOf = (evening: PublicLiveEvening): LiveNowView => {
  const played = evening.lines.filter((line) => line.state === 'done' || line.state === 'onStage');

  return {
    mode: 'quiet',
    badge: BADGES.ended,
    eyebrow: LAST_EYEBROW,
    title: played.at(-1)?.name ?? NOTHING_PLAYED,
    meta: toPlayedMeta(played.length, evening.lines.length),
    nextLabel: STATUS_EYEBROW,
    nextTitle: evening.phase === null ? END_OF_EVENING : PHASE_EYEBROWS[evening.phase],
  };
};

export const liveNowOf = (evening: PublicLiveEvening): LiveNowView => {
  if (evening.phase === null) {
    return waitingNowOf(evening);
  }
  if (!isRunning(evening)) {
    return endedNowOf(evening);
  }

  const shown = shownOf(evening);
  const onStage = evening.phase === 'onStage';

  return {
    mode: 'live',
    badge: BADGES.live,
    eyebrow: PHASE_EYEBROWS[evening.phase],
    title: shown?.name ?? NOTHING_PLACED,
    meta: groupMetaOf(shown),
    nextLabel: onStage ? NEXT_EYEBROW : AFTER_EYEBROW,
    nextTitle: lineAfter(evening, shown)?.name ?? END_OF_EVENING,
  };
};

export const liveOrderOf = (evening: PublicLiveEvening): LiveOrderRowView[] =>
  evening.lines.map((line, index) => ({
    key: String(line.actId),
    number: index + 1,
    name: line.name,
    meta: groupMetaOf(line),
    state: line.state,
    fact: ORDER_FACTS[line.state],
  }));

const monitorActOf = (line: PublicLiveLine): MonitorActView => ({
  key: String(line.actId),
  name: line.name,
  meta: groupMetaOf(line),
});

export const monitorStageOf = (evening: PublicLiveEvening): MonitorStageView => {
  const now = liveNowOf(evening);
  const next = isRunning(evening) ? lineIn(evening, 'next') : undefined;
  const upcomingFrom = next === undefined ? evening.lines.length : evening.lines.indexOf(next) + 1;

  return {
    eyebrow: now.eyebrow,
    title: now.title,
    meta: now.meta,
    call: next === undefined ? null : monitorActOf(next),
    upcoming: evening.lines
      .slice(upcomingFrom, upcomingFrom + MONITOR_UPCOMING_COUNT)
      .map(monitorActOf),
  };
};

export const stageActIdOf = (evening: PublicLiveEvening | null): number | null =>
  evening?.phase === 'onStage' ? (lineIn(evening, 'onStage')?.actId ?? null) : null;

export const liveWhenOf = ({ startsAt }: PublicLiveEvening): string =>
  `${formatWeekdayAndFullDate(startsAt)} · ${formatClockTime(startsAt)} Uhr`;

const PAIRING_CODE_HALF = 3;

export const pairingCodeOf = ({ code }: LiveMonitorPairing): string =>
  `${code.slice(0, PAIRING_CODE_HALF)} ${code.slice(PAIRING_CODE_HALF)}`;
