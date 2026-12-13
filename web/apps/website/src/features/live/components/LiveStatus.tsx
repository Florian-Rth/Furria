import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { LIVE_RECONNECTING, LIVE_SELF_UPDATING } from '@/features/live/live-copy';
import { LiveDot } from './LiveDot';

interface LiveStatusProps {
  connected: boolean;
}

export const LiveStatus: FC<LiveStatusProps> = ({ connected }) => {
  const text = connected ? LIVE_SELF_UPDATING : LIVE_RECONNECTING;
  const kind = connected ? 'waiting' : 'trial';

  return (
    <Stack direction="row" role="status" sx={{ alignItems: 'center', gap: 1, px: 0.5 }}>
      <LiveDot kind={kind} />
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
        {text}
      </Typography>
    </Stack>
  );
};
