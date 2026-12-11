import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { MONITOR_NO_CALL } from '@/features/live/live-copy';

export const LiveMonitorNoCall: FC = () => (
  <Typography variant="h3" component="p" sx={{ color: 'text.secondary' }}>
    {MONITOR_NO_CALL}
  </Typography>
);
