import { kkTokens } from '@furria/ui/tokens';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { inkTintPaint } from '@/features/live/live-paint';
import type { LiveBadgeKind, LiveBadgeView } from '@/features/live/live-view';
import { LiveDot } from './LiveDot';

const PILL_PAINTS: Record<LiveBadgeKind, (theme: Theme) => CSSObject> = {
  live: inkTintPaint,
  trial: (theme) => ({
    ...inkTintPaint(theme),
    boxShadow: `inset 0 0 0 1.5px ${(theme.vars ?? theme).palette.text.primary}`,
  }),
  waiting: inkTintPaint,
  ended: inkTintPaint,
};

interface LiveBadgeProps {
  badge: LiveBadgeView;
}

export const LiveBadge: FC<LiveBadgeProps> = ({ badge }) => (
  <Stack
    direction="row"
    data-live-badge={badge.kind}
    sx={[
      {
        flexShrink: 0,
        alignItems: 'center',
        gap: 0.875,
        py: 0.5,
        pl: 1.125,
        pr: 1.375,
        borderRadius: `${kkTokens.radius.pill}px`,
      },
      PILL_PAINTS[badge.kind],
    ]}
  >
    <LiveDot kind={badge.kind} />
    <Typography variant="caption" component="span" sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
      {badge.label}
    </Typography>
  </Stack>
);
