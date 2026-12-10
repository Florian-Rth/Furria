import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { MONITOR_STAGE_CLEAR } from '@/features/live/live-copy';

export const LiveMonitorStageClear: FC = () => (
  <Stack
    role="status"
    sx={{
      position: 'fixed',
      inset: 0,
      zIndex: 'modal',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'text.primary',
      color: 'background.default',
    }}
  >
    <Typography variant="display" component="p">
      {MONITOR_STAGE_CLEAR}
    </Typography>
  </Stack>
);
