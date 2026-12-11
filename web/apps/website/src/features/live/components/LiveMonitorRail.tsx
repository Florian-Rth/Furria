import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { MonitorRailView } from '@/features/live/live-view';
import { LiveMonitorFocus } from './LiveMonitorFocus';
import { LiveMonitorNextFlag } from './LiveMonitorNextFlag';
import { LiveMonitorRow } from './LiveMonitorRow';

interface LiveMonitorRailProps {
  rail: MonitorRailView;
}

export const LiveMonitorRail: FC<LiveMonitorRailProps> = ({ rail }) => {
  const before = rail.before.map((row) => (
    <LiveMonitorRow key={row.act.key} act={row.act} faded={row.faded} />
  ));
  const flag =
    rail.next === null ? null : (
      <LiveMonitorNextFlag label={rail.next.label} called={rail.focus.live} />
    );
  const next = rail.next === null ? null : <LiveMonitorRow act={rail.next.act} trailing={flag} />;
  const after = rail.after.map((row) => (
    <LiveMonitorRow key={row.act.key} act={row.act} faded={row.faded} />
  ));

  return (
    <Stack component="section" sx={{ justifyContent: 'center', height: '100%', minWidth: 0 }}>
      {before}
      <LiveMonitorFocus focus={rail.focus} />
      {next}
      {after}
    </Stack>
  );
};
