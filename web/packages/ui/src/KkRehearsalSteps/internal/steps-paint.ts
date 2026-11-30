import type { CSSObject, Theme } from '@mui/material/styles';
import { kkTokens } from '../../tokens';

export const THUMB_WIDTH = 8;
export const THUMB_HEIGHT = 5.25;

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
