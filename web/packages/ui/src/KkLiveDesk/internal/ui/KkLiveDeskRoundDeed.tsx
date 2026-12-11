import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskDeed } from '../../live-desk-types';

const ROUND_SIZE = '4rem';
const PROGRESS_SIZE = 22;

const roundPaint = (theme: Theme): CSSObject => ({
  flexShrink: 0,
  width: ROUND_SIZE,
  height: ROUND_SIZE,
  borderRadius: '50%',
  bgcolor: 'background.paper',
  color: 'text.primary',
  boxShadow: `inset 0 0 0 ${kkTokens.line.hair}px ${(theme.vars ?? theme).palette.divider}`,
  transition: kkTokens.motion.press,
  ...focusRing(theme),
  '&:active': { transform: 'scale(0.96)' },
  '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
});

interface KkLiveDeskRoundDeedProps {
  deed: KkLiveDeskDeed;
}

export const KkLiveDeskRoundDeed: FC<KkLiveDeskRoundDeedProps> = ({ deed }) => {
  const glyph = deed.loading ? (
    <CircularProgress size={PROGRESS_SIZE} color="inherit" />
  ) : (
    <KkIcon name={deed.icon} size="medium" />
  );

  return (
    <ButtonBase
      onClick={deed.onSelect}
      disabled={deed.disabled || deed.loading}
      aria-label={deed.label}
      aria-busy={deed.loading}
      sx={roundPaint}
    >
      {glyph}
    </ButtonBase>
  );
};
