import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { LiveDeskControls } from '../hooks/use-live-desk';
import type { DeskView } from '../live-desk-view';
import { DESK_LABEL } from '../live-direction-copy';
import type { LiveDirectionEvent } from '../schemas';
import { LiveDirectionCalls } from './LiveDirectionCalls';
import { LiveDirectionControls } from './LiveDirectionControls';
import { LiveDirectionMonitors } from './LiveDirectionMonitors';
import { LiveDirectionNext } from './LiveDirectionNext';
import { LiveDirectionNow } from './LiveDirectionNow';
import { LiveDirectionOrder } from './LiveDirectionOrder';
import { LiveDirectionStatus } from './LiveDirectionStatus';
import { LiveDirectionWaiting } from './LiveDirectionWaiting';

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
      <KkLiveDesk.Area area="status">
        <LiveDirectionStatus status={desk.status} />
      </KkLiveDesk.Area>
      <KkLiveDesk.Area area="center">
        <LiveDirectionNow now={desk.now} />
        <LiveDirectionNext next={desk.next} />
        {columnControls}
      </KkLiveDesk.Area>
      <KkLiveDesk.Area area="order">
        <LiveDirectionOrder event={event} rowCalls={desk.rowCalls} />
      </KkLiveDesk.Area>
      <KkLiveDesk.Area area="side">
        <LiveDirectionCalls calls={desk.calls} />
        <LiveDirectionWaiting waiting={desk.waiting} />
        <LiveDirectionMonitors event={event} />
      </KkLiveDesk.Area>
    </KkLiveDesk>
  );
};
