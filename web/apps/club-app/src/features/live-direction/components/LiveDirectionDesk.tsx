import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { LiveDeskControls } from '../hooks/use-live-desk';
import type { DeskView } from '../live-desk-view';
import { DESK_LABEL } from '../live-direction-copy';
import { LIVE_DIRECTION_HELP_SPOTS } from '../live-direction-help-copy';
import type { LiveDirectionEvent } from '../schemas';
import { LiveDirectionControls } from './LiveDirectionControls';
import { LiveDirectionNext } from './LiveDirectionNext';
import { LiveDirectionNow } from './LiveDirectionNow';
import { LiveDirectionOrder } from './LiveDirectionOrder';
import { LiveDirectionStatus } from './LiveDirectionStatus';

interface LiveDirectionDeskProps {
  event: LiveDirectionEvent;
  desk: DeskView;
  controls: LiveDeskControls | null;
}

export const LiveDirectionDesk: FC<LiveDirectionDeskProps> = ({ event, desk, controls }) => {
  const columnControls =
    controls === null ? null : <LiveDirectionControls controls={controls} placement="column" />;

  return (
    <KkLiveDesk label={DESK_LABEL}>
      <KkLiveDesk.Area area="stage" landing={LIVE_DIRECTION_HELP_SPOTS.stage}>
        <LiveDirectionStatus eventId={event.eventId} status={desk.status} />
        <LiveDirectionNow now={desk.now} />
        <LiveDirectionNext next={desk.next} />
        {columnControls}
      </KkLiveDesk.Area>
      <KkLiveDesk.Area area="order">
        <LiveDirectionOrder event={event} rowCall={desk.rowCall} />
      </KkLiveDesk.Area>
    </KkLiveDesk>
  );
};
