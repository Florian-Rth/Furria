import type { FC } from 'react';
import type { MonitorShown } from '@/features/live/hooks/use-live-monitor';
import { MONITOR_CONNECTING } from '@/features/live/live-copy';
import { LiveMonitorMessage } from './LiveMonitorMessage';
import { LiveMonitorPairing } from './LiveMonitorPairing';
import { LiveMonitorStage } from './LiveMonitorStage';
import { LiveMonitorStageClear } from './LiveMonitorStageClear';

const GROW = { flex: 1 } as const;
const STAGE_CLEAR = <LiveMonitorStageClear />;

interface LiveMonitorShownProps {
  shown: MonitorShown;
  stageClear: boolean;
}

export const LiveMonitorShown: FC<LiveMonitorShownProps> = ({ shown, stageClear }) => {
  if (shown.kind === 'connecting') {
    return <LiveMonitorMessage text={MONITOR_CONNECTING} sx={GROW} />;
  }
  if (shown.kind === 'pairing') {
    return <LiveMonitorPairing pairing={shown.pairing} sx={GROW} />;
  }

  const overlay = stageClear ? STAGE_CLEAR : null;

  return (
    <>
      <LiveMonitorStage evening={shown.evening} sx={GROW} />
      {overlay}
    </>
  );
};
