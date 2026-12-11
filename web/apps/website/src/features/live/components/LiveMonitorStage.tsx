import type { KkSx } from '@furria/ui/kk-sx';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { monitorStageOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveMonitorCall } from './LiveMonitorCall';
import { LiveMonitorNow } from './LiveMonitorNow';
import { LiveMonitorQueue } from './LiveMonitorQueue';

const CALL_COLUMN = { xs: 12, md: 7 } as const;
const QUEUE_COLUMN = { xs: 12, md: 5 } as const;
const NOW_BAND = { flex: 3, justifyContent: 'center', minWidth: 0 } as const;
const QUEUE_BAND = { flex: 2, alignContent: 'center', minWidth: 0 } as const;

interface LiveMonitorStageProps {
  evening: PublicLiveEvening;
  sx?: KkSx;
}

export const LiveMonitorStage: FC<LiveMonitorStageProps> = ({ evening, sx }) => {
  const stage = monitorStageOf(evening);

  return (
    <Stack sx={[{ gap: { xs: 3, md: 5 }, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="h3" component="h1" sx={{ color: 'text.secondary' }}>
        {evening.title}
      </Typography>
      <LiveMonitorNow stage={stage} sx={NOW_BAND} />
      <Divider />
      <Grid container columnSpacing={8} rowSpacing={4} sx={QUEUE_BAND}>
        <Grid size={CALL_COLUMN} sx={{ minWidth: 0 }}>
          <LiveMonitorCall call={stage.call} />
        </Grid>
        <Grid size={QUEUE_COLUMN} sx={{ minWidth: 0 }}>
          <LiveMonitorQueue upcoming={stage.upcoming} />
        </Grid>
      </Grid>
    </Stack>
  );
};
