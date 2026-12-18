import type { CSSObject, Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { kkTokens } from '../tokens';
import { isToneHex, luminanceOf } from './tone-color';

const { dark } = kkTokens.color;
const SHEEN_CORE = 0.38;
const SHEEN_EDGE = 0.08;
const DARK_EDGE = 0.34;
const NEAR_BLACK_LUMINANCE = 0.08;

const DARK_SHEEN = `radial-gradient(circle at 35% 30%, ${alpha(dark.ink, SHEEN_CORE)}, ${alpha(dark.ink, SHEEN_EDGE)} 55%, transparent 75%)`;

export const COLOUR_DOT_EDGE = kkTokens.line.hair;

const isNearBlack = (colour: string): boolean =>
  isToneHex(colour) && luminanceOf(colour) < NEAR_BLACK_LUMINANCE;

export const colourDotPaint = (theme: Theme, colour: string, edge: number): CSSObject => ({
  borderRadius: '50%',
  backgroundColor: colour,
  borderWidth: edge,
  borderStyle: 'solid',
  borderColor: (theme.vars ?? theme).palette.divider,
  ...theme.applyStyles('dark', {
    ...(isNearBlack(colour) ? { backgroundImage: DARK_SHEEN } : {}),
    borderColor: alpha(dark.ink, DARK_EDGE),
  }),
});
