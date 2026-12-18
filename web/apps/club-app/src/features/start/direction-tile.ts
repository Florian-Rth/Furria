import { EVENT_STATE_LABELS, toEventDayLabel } from '@/features/live-direction/live-direction-copy';
import type { CurrentLive } from '@/features/live-follow/schemas';

export interface DirectionTileView {
  label: string;
  head: string;
  eventId: number;
  title: string;
  meta: string;
}

const DIRECTION_HEAD = 'LIVE-REGIE';
const DIRECTION_LABEL = 'Live-Regie';

export const directionTileOf = (current: CurrentLive | undefined): DirectionTileView | null => {
  const next = current?.nextToRun ?? null;

  if ((current?.live ?? null) !== null || next === null) {
    return null;
  }

  return {
    label: DIRECTION_LABEL,
    head: DIRECTION_HEAD,
    eventId: next.eventId,
    title: next.title,
    meta: `${toEventDayLabel(next.startsAt)} · ${EVENT_STATE_LABELS[next.state]}`,
  };
};

export const showsDirectionTile = (current: CurrentLive | undefined): boolean =>
  directionTileOf(current) !== null;
