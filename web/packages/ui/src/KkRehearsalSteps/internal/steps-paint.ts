import type { CSSObject, Theme } from '@mui/material/styles';
import { kkTokens } from '../../tokens';

export const THUMB_WIDTH = 8;
export const THUMB_HEIGHT = 5.25;
const NUMBER_WIDTH = 3;

export const numberColumn = (theme: Theme): CSSObject => ({
  width: theme.spacing(NUMBER_WIDTH),
  flexShrink: 0,
  textAlign: 'right',
  fontVariantNumeric: 'tabular-nums',
});

export const thumbFrame = (theme: Theme): CSSObject => ({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  width: theme.spacing(THUMB_WIDTH),
  height: theme.spacing(THUMB_HEIGHT),
  borderRadius: `${kkTokens.radius.base / 2}px`,
  backgroundColor: (theme.vars ?? theme).palette.background.default,
});
