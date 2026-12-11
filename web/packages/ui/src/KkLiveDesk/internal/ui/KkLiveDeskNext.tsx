import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkLiveDeskCallTone, KkLiveDeskEffect } from '../../live-desk-types';
import { deskPanelPaint, LIVE_DESK_INSET, LIVE_DESK_WIDE } from '../live-desk-paint';
import { KkLiveDeskCallChip } from './KkLiveDeskCallChip';
import { KkLiveDeskCardHead } from './KkLiveDeskCardHead';
import { KkLiveDeskEffects } from './KkLiveDeskEffects';

const cardPaint = (theme: Theme): CSSObject => ({
  ...deskPanelPaint(theme),
  gap: 1.75,
  p: LIVE_DESK_INSET,
  [theme.breakpoints.up(LIVE_DESK_WIDE)]: { flexShrink: 0 },
});

interface KkLiveDeskNextProps {
  eyebrow: string;
  position: string | null;
  title: string;
  meta: string;
  quiet: boolean;
  callTone: KkLiveDeskCallTone;
  callText: string;
  effectsLabel: string;
  effects: readonly KkLiveDeskEffect[];
}

export const KkLiveDeskNext: FC<KkLiveDeskNextProps> = ({
  eyebrow,
  position,
  title,
  meta,
  quiet,
  callTone,
  callText,
  effectsLabel,
  effects,
}) => (
  <Stack component="section" data-kk-live-desk-next sx={cardPaint}>
    <KkLiveDeskCardHead eyebrow={eyebrow} position={position} />
    <Stack sx={{ gap: 0.5, minWidth: 0 }}>
      <Typography
        component="p"
        lang="de"
        sx={{
          m: 0,
          typography: 'h1',
          overflowWrap: 'break-word',
          hyphens: 'auto',
          color: quiet ? 'text.secondary' : 'text.primary',
        }}
      >
        {title}
      </Typography>
      <Typography
        component="p"
        sx={{ m: 0, typography: 'body2', fontWeight: 600, color: 'text.secondary' }}
      >
        {meta}
      </Typography>
    </Stack>
    <KkLiveDeskCallChip tone={callTone} text={callText} size="large" />
    <KkLiveDeskEffects label={effectsLabel} effects={effects} />
  </Stack>
);
