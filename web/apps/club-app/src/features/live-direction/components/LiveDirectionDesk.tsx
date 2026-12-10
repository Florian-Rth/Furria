import { KkLiveNow } from '@furria/ui/KkLiveNow';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { nowViewOf } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';
import { LiveDirectionMonitors } from './LiveDirectionMonitors';
import { LiveDirectionOrder } from './LiveDirectionOrder';
import { LiveDirectionWaiting } from './LiveDirectionWaiting';

const COLUMN_SIZE = { xs: 12, md: 6 } as const;

interface LiveDirectionDeskProps {
  event: LiveDirectionEvent;
}

export const LiveDirectionDesk: FC<LiveDirectionDeskProps> = ({ event }) => {
  const now = nowViewOf(event);

  return (
    <Grid container columnSpacing={3} rowSpacing={2} sx={{ minWidth: 0 }}>
      <Grid size={COLUMN_SIZE} sx={{ minWidth: 0 }}>
        <Stack sx={{ gap: 2, minWidth: 0 }}>
          <KkLiveNow
            mode={now.mode}
            badge={now.badge}
            eyebrow={now.eyebrow}
            title={now.title}
            meta={now.meta}
            nextLabel={now.nextLabel}
            nextTitle={now.nextTitle}
          />
          <LiveDirectionWaiting event={event} />
          <LiveDirectionMonitors event={event} />
        </Stack>
      </Grid>
      <Grid size={COLUMN_SIZE} sx={{ minWidth: 0 }}>
        <LiveDirectionOrder event={event} />
      </Grid>
    </Grid>
  );
};
