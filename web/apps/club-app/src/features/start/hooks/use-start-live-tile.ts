import type { KkStartTileReach } from '@furria/ui/reach';
import { Link } from '@tanstack/react-router';
import { useCurrentLiveQuery } from '@/features/live-follow/api';
import { LIVE_LINK_LABEL } from '@/features/live-follow/live-follow-copy';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import type { LiveTileLine, LiveTileView } from '../live-tile';
import { liveTileOf } from '../live-tile';

const DIRECTION_REACH_LABEL = 'Live-Regie öffnen';

export interface StartLiveTileView {
  label: string;
  head: string;
  reach: KkStartTileReach;
  lines: LiveTileLine[];
  calledOwn: boolean;
}

const reachOf = (tile: LiveTileView): KkStartTileReach =>
  tile.target === 'direction'
    ? {
        label: DIRECTION_REACH_LABEL,
        component: Link,
        to: '/live-direction/$eventId',
        params: { eventId: String(tile.eventId) },
      }
    : {
        label: LIVE_LINK_LABEL,
        component: Link,
        to: '/calendar/$calendarEntryId/live',
        params: { calendarEntryId: String(tile.eventId) },
      };

export const useStartLiveTile = (): StartLiveTileView | null => {
  const current = useCurrentLiveQuery().data;
  const directs = usePermissions().has(PERMISSION_KEYS.eventsLiveDirection);
  const tile = liveTileOf(current, directs);

  return tile === null
    ? null
    : {
        label: tile.label,
        head: tile.head,
        reach: reachOf(tile),
        lines: tile.lines,
        calledOwn: tile.calledOwn,
      };
};
