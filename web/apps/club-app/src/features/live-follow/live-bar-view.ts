import type { KkLiveBarTone } from '@furria/ui/KkLiveBar';
import type { KkLiveFollowBadgeMode } from '@furria/ui/KkLiveFollow';
import { END_OF_EVENING, PHASE_EYEBROWS } from '@/features/live-direction/live-direction-copy';
import {
  BADGES,
  BAR_CALL_LINE,
  BAR_LAST_LINE,
  BAR_OPEN_LABEL,
  OWN_STAGE_KICKER,
  toBarCallTitle,
  toBarNextLine,
} from './live-follow-copy';
import type { CurrentLiveEvening } from './schemas';

export interface LiveBarView {
  eventId: number;
  eventTitle: string;
  tone: KkLiveBarTone;
  badge: string;
  badgeMode: KkLiveFollowBadgeMode;
  title: string;
  line: string;
  label: string;
}

type LiveBarFace = Pick<LiveBarView, 'tone' | 'title' | 'line'>;

const isPlaying = (live: CurrentLiveEvening): boolean =>
  live.phase === 'beforeFirst' || live.phase === 'onStage';

const faceOf = (live: CurrentLiveEvening): LiveBarFace => {
  const { onStage, next } = live;

  if (isPlaying(live) && next?.own === true) {
    return { tone: 'call', title: toBarCallTitle(next.name), line: BAR_CALL_LINE };
  }
  if (live.phase === 'beforeFirst') {
    return {
      tone: 'plain',
      title: next?.name ?? END_OF_EVENING,
      line: PHASE_EYEBROWS.beforeFirst,
    };
  }
  if (live.phase !== 'onStage') {
    return { tone: 'plain', title: END_OF_EVENING, line: PHASE_EYEBROWS[live.phase] };
  }
  if (onStage?.own === true) {
    return { tone: 'plain', title: onStage.name, line: OWN_STAGE_KICKER };
  }

  return {
    tone: 'plain',
    title: onStage?.name ?? END_OF_EVENING,
    line: next === null ? BAR_LAST_LINE : toBarNextLine(next.name),
  };
};

export const liveBarOf = (live: CurrentLiveEvening): LiveBarView => {
  const face = faceOf(live);
  const badge = live.trial ? BADGES.trial : BADGES.live;

  return {
    ...face,
    eventId: live.eventId,
    eventTitle: live.title,
    badge,
    badgeMode: live.trial ? 'trial' : 'live',
    label: `${badge}: ${face.title} · ${face.line} · ${BAR_OPEN_LABEL}`,
  };
};
