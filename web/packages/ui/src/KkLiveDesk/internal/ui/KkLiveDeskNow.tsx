import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkLiveDeskMode, KkLiveDeskSegmentCell } from '../../live-desk-types';
import { deskPanelPaint, LIVE_DESK_INSET, LIVE_DESK_WIDE } from '../live-desk-paint';
import { KkLiveDeskCardHead } from './KkLiveDeskCardHead';
import { KkLiveDeskSegments } from './KkLiveDeskSegments';

const cardPaint = (theme: Theme): CSSObject => ({
  ...deskPanelPaint(theme),
  gap: 2,
  p: LIVE_DESK_INSET,
  [theme.breakpoints.up(LIVE_DESK_WIDE)]: { flex: 1, minHeight: 0 },
});

const titlePaintOf = (quiet: boolean): CSSObject => ({
  m: 0,
  typography: { xs: 'h1', [LIVE_DESK_WIDE]: 'display' },
  overflowWrap: 'break-word',
  hyphens: 'auto',
  color: quiet ? 'text.secondary' : 'text.primary',
});

interface KkLiveDeskNowProps {
  mode: KkLiveDeskMode;
  eyebrow: string;
  position: string | null;
  title: string;
  meta: string;
  quiet: boolean;
  segments: readonly KkLiveDeskSegmentCell[];
  doneLabel: string;
  restLabel: string;
}

export const KkLiveDeskNow: FC<KkLiveDeskNowProps> = ({
  mode,
  eyebrow,
  position,
  title,
  meta,
  quiet,
  segments,
  doneLabel,
  restLabel,
}) => (
  <Stack component="section" data-kk-live-desk-now={mode} sx={cardPaint}>
    <KkLiveDeskCardHead eyebrow={eyebrow} position={position} mode={mode} />
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      <Typography component="p" lang="de" aria-live="polite" sx={titlePaintOf(quiet)}>
        {title}
      </Typography>
      <Typography
        component="p"
        sx={{ m: 0, typography: 'subtitle1', fontWeight: 700, color: 'text.secondary' }}
      >
        {meta}
      </Typography>
    </Stack>
    <Stack sx={{ mt: 'auto', minWidth: 0 }}>
      <KkLiveDeskSegments segments={segments} doneLabel={doneLabel} restLabel={restLabel} />
    </Stack>
  </Stack>
);
