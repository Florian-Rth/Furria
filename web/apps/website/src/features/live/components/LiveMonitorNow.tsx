import { KkEyebrow } from '@furria/ui/KkEyebrow';
import type { KkSx } from '@furria/ui/kk-sx';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { MonitorStageView } from '@/features/live/live-view';

interface LiveMonitorNowProps {
  stage: MonitorStageView;
  sx?: KkSx;
}

export const LiveMonitorNow: FC<LiveMonitorNowProps> = ({ stage, sx }) => (
  <Stack sx={[{ gap: 2, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
    <KkEyebrow>{stage.eyebrow}</KkEyebrow>
    <Typography variant="poster" component="p" aria-live="polite" sx={{ overflowWrap: 'anywhere' }}>
      {stage.title}
    </Typography>
    <Typography variant="h1" component="p" sx={{ color: 'text.secondary' }}>
      {stage.meta}
    </Typography>
  </Stack>
);
