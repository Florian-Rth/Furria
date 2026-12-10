import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from '@tanstack/react-router';
import type { FC } from 'react';
import { LIVE_EVENT_LINK, LIVE_EYEBROW } from '@/features/live/live-copy';
import { liveWhenOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';

interface LiveHeaderProps {
  evening: PublicLiveEvening;
}

export const LiveHeader: FC<LiveHeaderProps> = ({ evening }) => {
  const when = liveWhenOf(evening);

  return (
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      <KkEyebrow>{LIVE_EYEBROW}</KkEyebrow>
      <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
        {evening.title}
      </Typography>
      <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {when}
        </Typography>
        <Link component={RouterLink} to={evening.eventPath} variant="body2">
          {LIVE_EVENT_LINK}
        </Link>
      </Stack>
    </Stack>
  );
};
