import { KkLiveNow } from '@furria/ui/KkLiveNow';
import { KkSection } from '@furria/ui/KkSection';
import { PageLayout } from '@furria/ui/PageLayout';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { liveNowOf, liveOrderOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveHeader } from './LiveHeader';
import { LiveOrder } from './LiveOrder';
import { LiveReconnecting } from './LiveReconnecting';

const RECONNECTING = <LiveReconnecting />;
const NOW_COLUMN = { xs: 12, md: 5 } as const;
const ORDER_COLUMN = { xs: 12, md: 7 } as const;

interface LivePageProps {
  evening: PublicLiveEvening;
  connected: boolean;
}

export const LivePage: FC<LivePageProps> = ({ evening, connected }) => {
  const now = liveNowOf(evening);
  const rows = liveOrderOf(evening);
  const reconnecting = connected ? null : RECONNECTING;

  return (
    <PageLayout>
      <PageLayout.Body>
        <KkSection>
          <Stack sx={{ gap: 3, minWidth: 0 }}>
            <LiveHeader evening={evening} />
            {reconnecting}
            <Grid container columnSpacing={3} rowSpacing={2} sx={{ minWidth: 0 }}>
              <Grid size={NOW_COLUMN} sx={{ minWidth: 0 }}>
                <KkLiveNow
                  mode={now.mode}
                  badge={now.badge}
                  eyebrow={now.eyebrow}
                  title={now.title}
                  meta={now.meta}
                  nextLabel={now.nextLabel}
                  nextTitle={now.nextTitle}
                />
              </Grid>
              <Grid size={ORDER_COLUMN} sx={{ minWidth: 0 }}>
                <LiveOrder rows={rows} />
              </Grid>
            </Grid>
          </Stack>
        </KkSection>
      </PageLayout.Body>
    </PageLayout>
  );
};
