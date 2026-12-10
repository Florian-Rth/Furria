import type { KkSx } from '@furria/ui/kk-sx';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { monitorStageOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveMonitorNow } from './LiveMonitorNow';
import { LiveMonitorQueue } from './LiveMonitorQueue';

const STAGE_COLUMN = { xs: 12, md: 8 } as const;
const SIDE_COLUMN = { xs: 12, md: 4 } as const;

interface LiveMonitorStageProps {
  evening: PublicLiveEvening;
  sx?: KkSx;
}

export const LiveMonitorStage: FC<LiveMonitorStageProps> = ({ evening, sx }) => {
  const stage = monitorStageOf(evening);

  return (
    <Stack sx={[{ gap: 3, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="h4" component="h1" sx={{ color: 'text.secondary' }}>
        {evening.title}
      </Typography>
      <Grid container columnSpacing={6} rowSpacing={4} sx={{ minWidth: 0 }}>
        <Grid size={STAGE_COLUMN} sx={{ minWidth: 0 }}>
          <LiveMonitorNow stage={stage} />
        </Grid>
        <Grid size={SIDE_COLUMN} sx={{ minWidth: 0 }}>
          <LiveMonitorQueue call={stage.call} upcoming={stage.upcoming} />
        </Grid>
      </Grid>
    </Stack>
  );
};
