import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { redInk } from '../../../internal/red-ink';
import { kkTokens } from '../../../tokens';
import type { KkLiveFollowBadgeMode } from '../live-follow-paint';
import { accentOf } from '../live-follow-paint';

const DOT = '0.5rem';

const dotPaintOf =
  (mode: KkLiveFollowBadgeMode) =>
  (theme: Theme): CSSObject => ({
    width: DOT,
    height: DOT,
    borderRadius: '50%',
    flexShrink: 0,
    backgroundColor:
      mode === 'live'
        ? accentOf(theme)
        : mode === 'trial'
          ? (theme.vars ?? theme).palette.text.primary
          : (theme.vars ?? theme).palette.text.disabled,
    boxShadow:
      mode === 'live'
        ? `0 0 0 3px color-mix(in srgb, ${accentOf(theme)} 18%, transparent)`
        : 'none',
    animation: mode === 'quiet' ? 'none' : kkTokens.motion.breath,
  });

const badgePaintOf =
  (mode: KkLiveFollowBadgeMode) =>
  (theme: Theme): CSSObject => ({
    flexShrink: 0,
    alignItems: 'center',
    gap: 0.75,
    typography: 'caption',
    fontWeight: 900,
    letterSpacing: kkTokens.type.tracking.label,
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    color: 'text.secondary',
    ...(mode === 'live' ? redInk(theme) : {}),
    ...(mode === 'trial'
      ? {
          color: 'text.primary',
          px: 1,
          py: 0.25,
          border: `${kkTokens.line.hair}px dashed ${(theme.vars ?? theme).palette.text.primary}`,
          borderRadius: `${kkTokens.radius.pill}px`,
        }
      : {}),
  });

interface LiveFollowBadgeProps {
  mode: KkLiveFollowBadgeMode;
  label: string;
}

export const LiveFollowBadge: FC<LiveFollowBadgeProps> = ({ mode, label }) => (
  <Stack direction="row" data-kk-live-follow-badge={mode} sx={badgePaintOf(mode)}>
    <Box component="span" aria-hidden sx={dotPaintOf(mode)} />
    {label}
  </Stack>
);
