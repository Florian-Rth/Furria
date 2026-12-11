import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { MonitorEdges } from '@/features/live/hooks/use-monitor-scroll';
import { useMonitorScroll } from '@/features/live/hooks/use-monitor-scroll';
import type { MonitorRailView } from '@/features/live/live-view';
import { LiveMonitorFocus } from './LiveMonitorFocus';
import { LiveMonitorNextFlag } from './LiveMonitorNextFlag';
import { LiveMonitorRow } from './LiveMonitorRow';

const FADE_SPAN = '10%';

const edgeMaskOf = ({ above, below }: MonitorEdges): string => {
  const top = above ? `transparent 0, black ${FADE_SPAN}` : 'black 0';
  const bottom = below ? `black calc(100% - ${FADE_SPAN}), transparent 100%` : 'black 100%';

  return `linear-gradient(to bottom, ${top}, ${bottom})`;
};

interface LiveMonitorRailProps {
  rail: MonitorRailView;
}

export const LiveMonitorRail: FC<LiveMonitorRailProps> = ({ rail }) => {
  const { listRef, focusRef, edges, onScroll, onLook } = useMonitorScroll(rail.focusKey);
  const before = rail.before.map((act) => <LiveMonitorRow key={act.key} act={act} />);
  const flag =
    rail.next === null ? null : (
      <LiveMonitorNextFlag label={rail.next.label} called={rail.focus.live} />
    );
  const next = rail.next === null ? null : <LiveMonitorRow act={rail.next.act} trailing={flag} />;
  const after = rail.after.map((act) => <LiveMonitorRow key={act.key} act={act} />);
  const maskImage = edgeMaskOf(edges);

  const handleScroll = (): void => {
    onScroll();
    onLook();
  };

  return (
    <Box
      ref={listRef}
      component="section"
      onScroll={handleScroll}
      onPointerDown={onLook}
      sx={{
        position: 'relative',
        height: '100%',
        minWidth: 0,
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        scrollbarWidth: 'none',
        maskImage,
      }}
    >
      <Stack sx={{ pt: 1.5, minWidth: 0 }}>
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
