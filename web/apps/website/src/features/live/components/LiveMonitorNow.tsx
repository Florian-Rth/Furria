import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { MonitorStageView } from '@/features/live/live-view';

interface LiveMonitorNowProps {
  stage: MonitorStageView;
}

export const LiveMonitorNow: FC<LiveMonitorNowProps> = ({ stage }) => (
  <Stack sx={{ gap: 2, minWidth: 0 }}>
    <KkEyebrow>{stage.eyebrow}</KkEyebrow>
    <Typography
      variant="display"
      component="p"
      aria-live="polite"
      sx={{ overflowWrap: 'anywhere' }}
    >
      {stage.title}
    </Typography>
    <Typography variant="h3" component="p" sx={{ color: 'text.secondary' }}>
      {stage.meta}
    </Typography>
  </Stack>
);
