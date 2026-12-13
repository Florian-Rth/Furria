import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from '@tanstack/react-router';
import type { FC } from 'react';
import type { LiveBadgeView } from '@/features/live/live-view';
import { liveDateOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveBadge } from './LiveBadge';

interface LiveHeaderProps {
  evening: PublicLiveEvening;
  badge: LiveBadgeView;
}

export const LiveHeader: FC<LiveHeaderProps> = ({ evening, badge }) => {
  const date = liveDateOf(evening);

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 2, minWidth: 0 }}>
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Link
          component={RouterLink}
          to={evening.eventPath}
          variant="h2"
          underline="none"
          color="inherit"
          sx={{ overflowWrap: 'anywhere' }}
        >
          {evening.title}
        </Link>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
          {date}
        </Typography>
      </Stack>
      <LiveBadge badge={badge} />
    </Stack>
  );
};
