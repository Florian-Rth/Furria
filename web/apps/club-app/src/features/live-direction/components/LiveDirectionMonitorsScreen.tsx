import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { useLiveMonitors } from '../hooks/use-live-monitors';
import { MONITORS_HEAD } from '../live-direction-copy';
import { LiveDirectionMonitorsBody } from './LiveDirectionMonitorsBody';
import { LiveDirectionMonitorsHelp } from './LiveDirectionMonitorsHelp';

const HELP = toScreenHelp(<LiveDirectionMonitorsHelp />);

interface LiveDirectionMonitorsScreenProps {
  eventId: number;
}

export const LiveDirectionMonitorsScreen: FC<LiveDirectionMonitorsScreenProps> = ({ eventId }) => {
  const control = useLiveMonitors(eventId);

  return (
    <KkScreen kind="detail" title={MONITORS_HEAD} origin={control.origin} help={HELP}>
      <LiveDirectionMonitorsBody control={control} />
    </KkScreen>
  );
};
