import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { MONITOR_CONNECTED, MONITOR_DISCONNECTED } from '@/features/live/live-copy';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

interface LiveMonitorConnectionProps {
  connected: boolean;
}

export const LiveMonitorConnection: FC<LiveMonitorConnectionProps> = ({ connected }) => {
  const text = connected ? MONITOR_CONNECTED : MONITOR_DISCONNECTED;
  const dot = connected ? 'success.main' : 'primary.main';

  return (
    <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 1.5 }}>
      <Box
        component="span"
        aria-hidden
        sx={{
          width: (theme) => theme.spacing(1.5),
          height: (theme) => theme.spacing(1.5),
          borderRadius: '50%',
          bgcolor: dot,
        }}
      />
      <LiveMonitorEyebrow tone="muted" size="small">
        {text}
      </LiveMonitorEyebrow>
    </Stack>
  );
};
