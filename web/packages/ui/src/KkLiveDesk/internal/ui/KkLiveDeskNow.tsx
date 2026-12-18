import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkLiveDeskCall, KkLiveDeskMode } from '../../live-desk-types';
import { deskPanelPaint, LIVE_DESK_INSET, LIVE_DESK_WIDE } from '../live-desk-paint';
import { KkLiveDeskCallLine } from './KkLiveDeskCallLine';
import { KkLiveDeskCardHead } from './KkLiveDeskCardHead';

const cardPaint = (theme: Theme): CSSObject => ({
  ...deskPanelPaint(theme),
  flexShrink: 0,
  gap: 1.25,
  p: 1.75,
  [theme.breakpoints.up(LIVE_DESK_WIDE)]: { p: LIVE_DESK_INSET, gap: 1.75, flex: 1, minHeight: 0 },
});

const titlePaintOf = (quiet: boolean): CSSObject => ({
  m: 0,
  typography: { xs: 'h2', [LIVE_DESK_WIDE]: quiet ? 'h1' : 'display' },
  overflowWrap: 'break-word',
  hyphens: 'auto',
  color: quiet ? 'text.secondary' : 'text.primary',
});

interface KkLiveDeskNowProps {
  mode: KkLiveDeskMode;
  eyebrow: string;
  title: string;
  meta: string;
  quiet: boolean;
  call: KkLiveDeskCall | null;
}

export const KkLiveDeskNow: FC<KkLiveDeskNowProps> = ({
  mode,
  eyebrow,
  title,
  meta,
  quiet,
  call,
}) => {
  const metaPart =
    meta === '' ? null : (
      <Typography
        component="p"
        sx={{ m: 0, typography: 'subtitle1', fontWeight: 700, color: 'text.secondary' }}
      >
        {meta}
      </Typography>
    );
  const callPart =
    call === null ? null : (
      <Stack sx={{ mt: 'auto', minWidth: 0 }}>
        <KkLiveDeskCallLine call={call} />
      </Stack>
    );

  return (
    <Stack component="section" data-kk-live-desk-now={mode} sx={cardPaint}>
      <KkLiveDeskCardHead eyebrow={eyebrow} mode={mode} />
      <Stack sx={{ gap: 0.75, minWidth: 0 }}>
        <Typography component="p" lang="de" aria-live="polite" sx={titlePaintOf(quiet)}>
          {title}
        </Typography>
        {metaPart}
      </Stack>
      {callPart}
    </Stack>
  );
};
