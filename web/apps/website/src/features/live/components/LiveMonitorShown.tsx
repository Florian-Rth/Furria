import type { FC } from 'react';
import type { MonitorShown } from '@/features/live/hooks/use-live-monitor';
import { LiveMonitorConnecting } from './LiveMonitorConnecting';
import { LiveMonitorEvening } from './LiveMonitorEvening';
import { LiveMonitorPairing } from './LiveMonitorPairing';

interface LiveMonitorShownProps {
  shown: MonitorShown;
  connected: boolean;
  stageClear: boolean;
}

export const LiveMonitorShown: FC<LiveMonitorShownProps> = ({ shown, connected, stageClear }) => {
  if (shown.kind === 'connecting') {
    return <LiveMonitorConnecting connected={connected} />;
  }
  if (shown.kind === 'pairing') {
    return <LiveMonitorPairing pairing={shown.pairing} connected={connected} />;
  }

  return (
    <LiveMonitorEvening evening={shown.evening} connected={connected} stageClear={stageClear} />
  );
};
