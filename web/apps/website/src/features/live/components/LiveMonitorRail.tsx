import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useMonitorScroll } from '@/features/live/hooks/use-monitor-scroll';
import type { MonitorRailView } from '@/features/live/live-view';
import { LiveMonitorFocus } from './LiveMonitorFocus';
import { LiveMonitorNextFlag } from './LiveMonitorNextFlag';
import { LiveMonitorRow } from './LiveMonitorRow';

const EDGE_FADE =
  'linear-gradient(to bottom, transparent 0, black 12%, black 88%, transparent 100%)';

interface LiveMonitorRailProps {
  rail: MonitorRailView;
}

export const LiveMonitorRail: FC<LiveMonitorRailProps> = ({ rail }) => {
  const { focusRef, onLook } = useMonitorScroll(rail.focusKey);
  const before = rail.before.map((act) => <LiveMonitorRow key={act.key} act={act} />);
  const flag =
    rail.next === null ? null : (
      <LiveMonitorNextFlag label={rail.next.label} called={rail.focus.live} />
    );
  const next = rail.next === null ? null : <LiveMonitorRow act={rail.next.act} trailing={flag} />;
  const after = rail.after.map((act) => <LiveMonitorRow key={act.key} act={act} />);

  return (
    <Box
      component="section"
      onScroll={onLook}
      onPointerDown={onLook}
      sx={{
        height: '100%',
        minWidth: 0,
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        maskImage: EDGE_FADE,
      }}
    >
      <Stack sx={{ py: '40vh', minWidth: 0 }}>
        {before}
        <Box ref={focusRef}>
          <LiveMonitorFocus focus={rail.focus} />
        </Box>
        {next}
        {after}
      </Stack>
    </Box>
  );
};
