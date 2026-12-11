import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskGo, KkLiveDeskPlacement } from '../../live-desk-types';
import { deskEyebrowPaint } from '../live-desk-paint';

const PROGRESS_SIZE = 26;
const PRESSED_SCALE = 0.985;
const PRESS_MOTION = kkTokens.motion.press;

const goPaintOf =
  (placement: KkLiveDeskPlacement) =>
  (theme: Theme): CSSObject => {
    const palette = (theme.vars ?? theme).palette;

    return {
      flex: placement === 'foot' ? 1 : 'none',
      minWidth: 0,
      justifyContent: 'flex-start',
      gap: 1.75,
      minHeight: placement === 'column' ? '5rem' : '4rem',
      py: 1,
      pl: placement === 'column' ? 3 : 2.5,
      pr: 2,
      borderRadius: `${kkTokens.radius.pill}px`,
      bgcolor: palette.primary.main,
      color: palette.primary.contrastText,
      textAlign: 'left',
      boxShadow: kkTokens.shadow.rest,
      transition: PRESS_MOTION,
      ...focusRing(theme),
      '&:active': { transform: `scale(${PRESSED_SCALE})` },
      '@media (hover: hover)': { '&:hover': { bgcolor: palette.primary.dark } },
      '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
    };
  };

interface KkLiveDeskGoButtonProps {
  go: KkLiveDeskGo;
  placement: KkLiveDeskPlacement;
}

export const KkLiveDeskGoButton: FC<KkLiveDeskGoButtonProps> = ({ go, placement }) => {
  const glyph = go.loading ? (
    <CircularProgress size={PROGRESS_SIZE} color="inherit" />
  ) : (
    <KkIcon name={go.icon} size="medium" />
  );
  const eyebrow =
    go.eyebrow === null ? null : (
      <Typography
        component="span"
        variant="overline"
        sx={[deskEyebrowPaint, { color: 'inherit', opacity: kkTokens.opacity.onAccent }]}
      >
        {go.eyebrow}
      </Typography>
    );
  const detail =
    go.detail === null ? null : (
      <Typography
        component="span"
        noWrap
        sx={{
          typography: 'caption',
          fontWeight: 700,
          lineHeight: 1.2,
          color: 'inherit',
          opacity: kkTokens.opacity.onAccent,
        }}
      >
        {go.detail}
      </Typography>
    );
  const named = go.eyebrow === null ? go.label : `${go.eyebrow}: ${go.label}`;
  const accessibleLabel = go.detail === null ? named : `${named}. ${go.detail}`;

  return (
    <ButtonBase
      onClick={go.onSelect}
      disabled={go.disabled || go.loading}
      aria-label={accessibleLabel}
      aria-busy={go.loading}
      data-kk-live-go
      sx={goPaintOf(placement)}
    >
      <Stack component="span" sx={{ flexShrink: 0 }}>
        {glyph}
      </Stack>
      <Stack component="span" sx={{ minWidth: 0, gap: 0.625 }}>
        {eyebrow}
        <Typography
          component="span"
          noWrap
          sx={{ typography: placement === 'column' ? 'h2' : 'h3', lineHeight: 1 }}
        >
          {go.label}
        </Typography>
        {detail}
      </Stack>
    </ButtonBase>
  );
};
