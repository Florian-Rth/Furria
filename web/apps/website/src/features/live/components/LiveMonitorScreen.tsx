import type { FC } from 'react';
import { useLiveMonitor } from '@/features/live/hooks/use-live-monitor';
import { useScreenWakeLock } from '@/features/live/hooks/use-screen-wake-lock';
import { LiveMonitorFrame } from './LiveMonitorFrame';
import { LiveMonitorShown } from './LiveMonitorShown';
import { LiveReconnecting } from './LiveReconnecting';

const RECONNECTING = <LiveReconnecting />;

export const LiveMonitorScreen: FC = () => {
  useScreenWakeLock();
  const { shown, connected, stageClear } = useLiveMonitor();
  const reconnecting = connected ? null : RECONNECTING;

  return (
    <LiveMonitorFrame>
      {reconnecting}
      <LiveMonitorShown shown={shown} stageClear={stageClear} />
    </LiveMonitorFrame>
  );
};
