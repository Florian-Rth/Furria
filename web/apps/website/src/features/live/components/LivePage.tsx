import { PageLayout } from '@furria/ui/PageLayout';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { liveBadgeOf, liveProgressOf, liveRunOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveComingEvents } from './LiveComingEvents';
import { LiveHeader } from './LiveHeader';
import { LiveProgress } from './LiveProgress';
import { LiveRun } from './LiveRun';
import { LiveStatus } from './LiveStatus';
import { LiveTrialStrip } from './LiveTrialStrip';

const TRIAL_STRIP = <LiveTrialStrip />;

interface LivePageProps {
  evening: PublicLiveEvening;
  connected: boolean;
}

export const LivePage: FC<LivePageProps> = ({ evening, connected }) => {
  const badge = liveBadgeOf(evening);
  const progress = liveProgressOf(evening);
  const run = liveRunOf(evening);
  const trial = evening.trial ? TRIAL_STRIP : null;

  return (
    <PageLayout>
      <PageLayout.Prose>
        <Stack sx={{ gap: 2.5, minWidth: 0 }}>
          {trial}
          <LiveHeader evening={evening} badge={badge} />
          <LiveProgress progress={progress} />
          <LiveRun run={run} count={evening.lines.length} />
          <LiveComingEvents evening={evening} />
          <LiveStatus connected={connected} />
        </Stack>
      </PageLayout.Prose>
    </PageLayout>
  );
};
