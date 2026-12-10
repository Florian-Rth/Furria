import { KkLiveNow } from '@furria/ui/KkLiveNow';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { nowViewOf } from '@/features/live-direction/live-direction-view';
import { ownActsOf } from '../live-follow-view';
import type { MemberLiveEvening } from '../schemas';
import { LiveFollowOrder } from './LiveFollowOrder';
import { LiveFollowOwn } from './LiveFollowOwn';

const COLUMN_SIZE = { xs: 12, md: 6 } as const;

interface LiveFollowViewProps {
  evening: MemberLiveEvening;
}

export const LiveFollowView: FC<LiveFollowViewProps> = ({ evening }) => {
  const now = nowViewOf(evening);
  const ownActs = ownActsOf(evening);
  const own = ownActs.length === 0 ? null : <LiveFollowOwn acts={ownActs} />;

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
          {own}
        </Stack>
      </Grid>
      <Grid size={COLUMN_SIZE} sx={{ minWidth: 0 }}>
        <LiveFollowOrder evening={evening} />
      </Grid>
    </Grid>
  );
};
