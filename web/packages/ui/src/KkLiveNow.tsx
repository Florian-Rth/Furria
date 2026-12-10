import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { redInk } from './internal/red-ink';
import { KkEyebrow } from './KkEyebrow';
import { KkPanel } from './KkPanel';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

export type KkLiveNowMode = 'live' | 'trial' | 'quiet';

const DOT = '0.625rem';

const dotPaintOf =
  (mode: KkLiveNowMode) =>
  (theme: Theme): CSSObject => ({
    width: DOT,
    height: DOT,
    borderRadius: '50%',
    flexShrink: 0,
    backgroundColor:
      mode === 'live'
        ? (theme.vars ?? theme).palette.primary.main
        : mode === 'trial'
          ? (theme.vars ?? theme).palette.text.secondary
          : (theme.vars ?? theme).palette.text.disabled,
    animation: mode === 'quiet' ? 'none' : kkTokens.motion.breath,
  });

const badgePaintOf =
  (mode: KkLiveNowMode) =>
  (theme: Theme): CSSObject => ({
    typography: 'caption',
    fontWeight: 800,
    whiteSpace: 'nowrap',
    color: 'text.secondary',
    ...(mode === 'live' ? redInk(theme) : {}),
  });

const TITLE_PAINT: CSSObject = { overflowWrap: 'anywhere', minWidth: 0 };

const NEXT_PAINT = (theme: Theme): CSSObject => ({
  gap: 0.25,
  pt: 1.5,
  borderTop: `1px solid ${(theme.vars ?? theme).palette.divider}`,
});

interface KkLiveNowProps {
  mode: KkLiveNowMode;
  badge: string;
  eyebrow: string;
  title: string;
  meta: string;
  nextLabel: string;
  nextTitle: string;
  sx?: KkSx;
}

export const KkLiveNow: FC<KkLiveNowProps> = ({
  mode,
  badge,
  eyebrow,
  title,
  meta,
  nextLabel,
  nextTitle,
  sx,
}) => (
  <KkPanel variant="block" chevron={false} sx={sx}>
    <Stack data-kk-live-now={mode} sx={{ gap: 1.5, minWidth: 0 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <KkEyebrow tone="muted">{eyebrow}</KkEyebrow>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
          <Box component="span" aria-hidden sx={dotPaintOf(mode)} />
          <Box component="span" sx={badgePaintOf(mode)}>
            {badge}
          </Box>
        </Stack>
      </Stack>
      <Stack sx={{ gap: 0.5, minWidth: 0 }}>
        <Typography variant="h1" component="p" aria-live="polite" sx={TITLE_PAINT}>
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {meta}
        </Typography>
      </Stack>
      <Stack sx={NEXT_PAINT}>
        <KkEyebrow tone="muted">{nextLabel}</KkEyebrow>
        <Typography variant="h4" component="p" sx={TITLE_PAINT}>
          {nextTitle}
        </Typography>
      </Stack>
    </Stack>
  </KkPanel>
);
