import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkLiveDeskCall } from '../../live-desk-types';
import { deskPanelPaint, LIVE_DESK_INSET, LIVE_DESK_WIDE } from '../live-desk-paint';
import { KkLiveDeskCallLine } from './KkLiveDeskCallLine';
import { KkLiveDeskCardHead } from './KkLiveDeskCardHead';

const cardPaint = (theme: Theme): CSSObject => ({
  ...deskPanelPaint(theme),
  flexShrink: 0,
  gap: 1,
  p: 1.75,
  [theme.breakpoints.up(LIVE_DESK_WIDE)]: { p: LIVE_DESK_INSET, gap: 1.5 },
});

interface KkLiveDeskNextProps {
  eyebrow: string;
  title: string;
  meta: string;
  quiet: boolean;
  call: KkLiveDeskCall;
}

export const KkLiveDeskNext: FC<KkLiveDeskNextProps> = ({ eyebrow, title, meta, quiet, call }) => {
  const metaPart =
    meta === '' ? null : (
      <Typography
        component="p"
        sx={{ m: 0, typography: 'body2', fontWeight: 600, color: 'text.secondary' }}
      >
        {meta}
      </Typography>
    );

  return (
    <Stack component="section" data-kk-live-desk-next sx={cardPaint}>
      <KkLiveDeskCardHead eyebrow={eyebrow} />
      <Stack sx={{ gap: 0.5, minWidth: 0 }}>
        <Typography
          component="p"
          lang="de"
          sx={{
            m: 0,
            typography: { xs: 'h3', [LIVE_DESK_WIDE]: 'h2' },
            overflowWrap: 'break-word',
            hyphens: 'auto',
            color: quiet ? 'text.secondary' : 'text.primary',
          }}
        >
          {title}
        </Typography>
        {metaPart}
      </Stack>
      <KkLiveDeskCallLine call={call} />
    </Stack>
  );
};
