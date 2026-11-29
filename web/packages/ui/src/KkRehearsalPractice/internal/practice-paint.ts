import type { CSSObject, Theme } from '@mui/material/styles';
import { focusRing } from '../../internal/focus-ring';
import { kkTokens } from '../../tokens';

const CHIP_WIDTH = 7.5;

export const practiceChip = (theme: Theme): CSSObject => ({
  flexShrink: 0,
  minWidth: theme.spacing(CHIP_WIDTH),
  height: kkTokens.tapTarget,
  paddingInline: theme.spacing(1),
  gap: theme.spacing(0.75),
  borderRadius: `${kkTokens.radius.pill}px`,
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderColor: (theme.vars ?? theme).palette.divider,
  ...theme.typography.caption,
  fontWeight: 800,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  color: (theme.vars ?? theme).palette.text.primary,
  transition: kkTokens.motion.press,
  '&:active': { transform: 'scale(0.96)' },
  '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
  ...focusRing(theme),
});

export const practiceRound = (theme: Theme): CSSObject => ({
  flexShrink: 0,
  width: kkTokens.tapTarget,
  height: kkTokens.tapTarget,
  borderRadius: `${kkTokens.radius.pill}px`,
  color: (theme.vars ?? theme).palette.text.primary,
  transition: kkTokens.motion.press,
  '&:active': { transform: 'scale(0.92)' },
  '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
  ...focusRing(theme),
});
