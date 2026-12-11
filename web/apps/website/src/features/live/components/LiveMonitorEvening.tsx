import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { liveProgressOf, monitorRailOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveMonitorConnection } from './LiveMonitorConnection';
import { LiveMonitorProgress } from './LiveMonitorProgress';
import { LiveMonitorRail } from './LiveMonitorRail';
import { LiveMonitorStageClear } from './LiveMonitorStageClear';
import { LiveMonitorTop } from './LiveMonitorTop';
import { LiveMonitorTrialMark } from './LiveMonitorTrialMark';

const TRIAL_MARK = <LiveMonitorTrialMark />;

interface LiveMonitorEveningProps {
  evening: PublicLiveEvening;
  connected: boolean;
  stageClear: boolean;
}

export const LiveMonitorEvening: FC<LiveMonitorEveningProps> = ({
  evening,
  connected,
  stageClear,
}) => {
  const progress = liveProgressOf(evening);
  const rail = monitorRailOf(evening);
  const trial = evening.trial ? TRIAL_MARK : null;
  const detail = <LiveMonitorProgress label={progress.label} />;
  const connection = <LiveMonitorConnection connected={connected} />;

  if (stageClear) {
    return (
      <>
        <LiveMonitorTop title={evening.title} detail={detail} trailing={trial} />
        <LiveMonitorStageClear evening={evening} connection={connection} />
      </>
    );
  }

  return (
    <>
      <LiveMonitorTop title={evening.title} detail={detail} trailing={trial} />
      <Stack sx={{ flex: 1, minHeight: 0, minWidth: 0, px: 6, pt: 3, pb: 2 }}>
        <LiveMonitorRail rail={rail} />
      </Stack>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', px: 6, pb: 2.5 }}>
        {connection}
      </Stack>
    </>
  );
};
