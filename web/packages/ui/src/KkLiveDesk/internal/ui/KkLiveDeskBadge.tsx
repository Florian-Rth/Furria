import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { redInk } from '../../../internal/red-ink';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskMode } from '../../live-desk-types';
import { liveDotPaintOf } from '../live-desk-paint';

const badgePaintOf =
  (mode: KkLiveDeskMode) =>
  (theme: Theme): CSSObject => ({
    alignItems: 'center',
    flexShrink: 0,
    gap: 1,
    typography: 'caption',
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: kkTokens.type.tracking.section,
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    color: mode === 'quiet' ? 'text.secondary' : 'text.primary',
    ...(mode === 'live' ? redInk(theme) : {}),
    ...(mode === 'trial'
      ? {
          minHeight: '1.75rem',
          px: 1.25,
          borderWidth: kkTokens.line.hair,
          borderStyle: 'dashed',
          borderColor: (theme.vars ?? theme).palette.text.primary,
          borderRadius: `${kkTokens.radius.pill}px`,
        }
      : {}),
  });

interface KkLiveDeskBadgeProps {
  mode: KkLiveDeskMode;
  label: string;
}

export const KkLiveDeskBadge: FC<KkLiveDeskBadgeProps> = ({ mode, label }) => (
  <Stack direction="row" component="span" data-kk-live-badge={mode} sx={badgePaintOf(mode)}>
    <Box component="span" aria-hidden sx={liveDotPaintOf(mode)} />
    <span>{label}</span>
  </Stack>
);
