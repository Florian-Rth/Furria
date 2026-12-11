import type { KkStartTileReach } from '@furria/ui/reach';
import { Link } from '@tanstack/react-router';
import { useCurrentLiveQuery } from '@/features/live-follow/api';
import type { DirectionTileView } from '../direction-tile';
import { directionTileOf } from '../direction-tile';

const DIRECTION_REACH_LABEL = 'Live-Regie öffnen';

export interface StartDirectionTileView extends DirectionTileView {
  reach: KkStartTileReach;
}

export const useStartDirectionTile = (): StartDirectionTileView | null => {
  const tile = directionTileOf(useCurrentLiveQuery().data);

  return tile === null
    ? null
    : {
        ...tile,
        reach: {
          label: DIRECTION_REACH_LABEL,
          component: Link,
          to: '/live-direction/$eventId',
          params: { eventId: String(tile.eventId) },
        },
      };
};
