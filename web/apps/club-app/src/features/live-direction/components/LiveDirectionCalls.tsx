import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { DeskCallRowView } from '../live-desk-view';
import { CALLS_HEAD } from '../live-direction-copy';

interface LiveDirectionCallsProps {
  calls: readonly DeskCallRowView[];
}

export const LiveDirectionCalls: FC<LiveDirectionCallsProps> = ({ calls }) => {
  const rows = calls.map((call) => (
    <KkLiveDesk.Row
      key={call.key}
      number={call.number}
      icon="campaign"
      kicker={call.kicker}
      kickerTone={call.accent ? 'accent' : 'muted'}
      title={call.title}
      meta={call.meta}
      state={call.quiet ? 'dimmed' : 'plain'}
    />
  ));

  return (
    <KkLiveDesk.Panel label={CALLS_HEAD}>
      <KkLiveDesk.Rows>{rows}</KkLiveDesk.Rows>
    </KkLiveDesk.Panel>
  );
};
