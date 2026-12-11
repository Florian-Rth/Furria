import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';
import { MONITOR_TEXT_PAINT } from '@/features/live/live-paint';
import type { LiveActView } from '@/features/live/live-view';
import { LiveMonitorMark } from './LiveMonitorMark';

interface LiveMonitorRowProps {
  act: LiveActView;
  faded?: boolean;
  trailing?: ReactNode;
}

const FADED_OPACITY = 0.42;

export const LiveMonitorRow: FC<LiveMonitorRowProps> = ({ act, faded = false, trailing }) => {
  const number = String(act.number);
  const opacity = faded ? FADED_OPACITY : 1;
  const done = act.state === 'done';
  const nameColor = done ? 'text.secondary' : 'text.primary';

  return (
    <Stack
      direction="row"
      data-live-monitor-act={act.state}
      sx={{
        alignItems: 'center',
        gap: 3,
        py: 2,
        px: 4,
        borderBottom: 1,
        borderColor: 'divider',
        opacity,
        minWidth: 0,
      }}
    >
      <LiveMonitorMark done={done} />
      <Typography
        variant="h1"
        component="span"
        sx={{ minWidth: (theme) => theme.spacing(6), textAlign: 'right', color: 'text.disabled' }}
      >
        {number}
      </Typography>
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="h1"
          component="p"
          noWrap
          sx={{ ...MONITOR_TEXT_PAINT, color: nameColor }}
        >
          {act.name}
        </Typography>
        <Typography
          variant="h2"
          component="p"
          noWrap
          sx={{ ...MONITOR_TEXT_PAINT, fontWeight: 700, color: 'text.secondary' }}
        >
          {act.meta}
        </Typography>
      </Stack>
      {trailing}
    </Stack>
  );
};
