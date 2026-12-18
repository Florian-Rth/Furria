import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import type { FC } from 'react';
import type { LiveBadgeKind } from '@/features/live/live-view';

type LiveDotSize = 'small' | 'large';

const DOT_COLORS: Record<LiveBadgeKind, string> = {
  live: 'primary.main',
  trial: 'text.primary',
  waiting: 'text.disabled',
  ended: 'text.disabled',
};

const DOT_SIZES: Record<LiveDotSize, number> = { small: 1, large: 2.5 };

const isBreathing = (kind: LiveBadgeKind): boolean => kind === 'live' || kind === 'trial';

interface LiveDotProps {
  kind: LiveBadgeKind;
  size?: LiveDotSize;
}

export const LiveDot: FC<LiveDotProps> = ({ kind, size = 'small' }) => {
  const animation = isBreathing(kind) ? kkTokens.motion.breath : 'none';

  return (
    <Box
      component="span"
      aria-hidden
      sx={{
        flexShrink: 0,
        width: (theme) => theme.spacing(DOT_SIZES[size]),
        height: (theme) => theme.spacing(DOT_SIZES[size]),
        borderRadius: '50%',
        bgcolor: DOT_COLORS[kind],
        animation,
      }}
    />
  );
};
