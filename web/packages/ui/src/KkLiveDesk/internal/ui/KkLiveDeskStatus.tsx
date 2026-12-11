import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkButton } from '../../../KkButton';
import { KkIcon } from '../../../KkIcon';
import type { KkLiveDeskLink, KkLiveDeskMode, KkLiveDeskSegmentCell } from '../../live-desk-types';
import { deskPanelPaint, LIVE_DESK_WIDE } from '../live-desk-paint';
import { KkLiveDeskBadge } from './KkLiveDeskBadge';
import { KkLiveDeskSegments } from './KkLiveDeskSegments';

const linePaint = (theme: Theme): CSSObject => ({
  ...deskPanelPaint(theme),
  flexShrink: 0,
  gap: 0.75,
  pt: 0.5,
  pb: 1.25,
  pl: 1.5,
  pr: 0.5,
});

const wideOnly = (theme: Theme): CSSObject => ({
  display: 'none',
  [theme.breakpoints.up(LIVE_DESK_WIDE)]: { display: 'inline' },
});

const narrowOnly = (theme: Theme): CSSObject => ({
  display: 'inline',
  [theme.breakpoints.up(LIVE_DESK_WIDE)]: { display: 'none' },
});

interface KkLiveDeskStatusProps {
  mode: KkLiveDeskMode;
  badge: string;
  progress: string;
  progressShort: string;
  segments: readonly KkLiveDeskSegmentCell[];
  monitor: KkLiveDeskLink;
}

export const KkLiveDeskStatus: FC<KkLiveDeskStatusProps> = ({
  mode,
  badge,
  progress,
  progressShort,
  segments,
  monitor,
}) => (
  <Stack data-kk-live-desk-status={mode} sx={linePaint}>
    <Stack
      direction="row"
      sx={{ alignItems: 'center', gap: 1.5, minWidth: 0, minHeight: '2.25rem' }}
    >
      <KkLiveDeskBadge mode={mode} label={badge} />
      <Typography
        component="p"
        aria-live="polite"
        aria-label={progress}
        sx={{ m: 0, typography: 'subtitle2', fontWeight: 800, whiteSpace: 'nowrap' }}
      >
        <Box component="span" aria-hidden sx={wideOnly}>
          {progress}
        </Box>
        <Box component="span" aria-hidden sx={narrowOnly}>
          {progressShort}
        </Box>
      </Typography>
      <KkButton
        size="small"
        variant="text"
        startIcon={<KkIcon name={monitor.icon} size="small" />}
        component={monitor.component}
        to={monitor.to}
        params={monitor.params}
        ariaLabel={monitor.label}
        sx={{ flexShrink: 0, ml: 'auto', color: 'text.secondary', whiteSpace: 'nowrap' }}
      >
        <Box component="span" sx={wideOnly}>
          {monitor.label}
        </Box>
        <Box component="span" sx={narrowOnly}>
          {monitor.shortLabel}
        </Box>
      </KkButton>
    </Stack>
    <Stack direction="row" sx={{ pr: 1 }}>
      <KkLiveDeskSegments segments={segments} />
    </Stack>
  </Stack>
);
