import type { CSSObject, Theme } from '@mui/material/styles';
import { redInk } from '../../internal/red-ink';
import { applyScheme, schemeEdge } from '../../internal/scheme-paint';
import { kkTokens } from '../../tokens';
import type { KkLiveDeskCallTone, KkLiveDeskMode } from '../live-desk-types';

const { light, dark } = kkTokens.color;

export const LIVE_DESK_GAP = 1.5;
export const LIVE_DESK_INSET = 2;
export const LIVE_DESK_HEAD_HEIGHT = '2.75rem';
export const LIVE_DESK_WIDE = 'desktop';

export const deskPanelPaint = (theme: Theme): CSSObject => ({
  position: 'relative',
  minWidth: 0,
  bgcolor: 'background.paper',
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderRadius: `${kkTokens.radius.base}px`,
  ...applyScheme(theme, schemeEdge(light.line2, dark.line2), {
    light: { boxShadow: kkTokens.shadow.rest },
    dark: { boxShadow: 'none' },
  }),
});

export const deskRulePaint = (theme: Theme): CSSObject => ({
  borderWidth: 0,
  borderStyle: 'solid',
  ...applyScheme(theme, schemeEdge(light.line2, dark.line2)),
});

export const deskEyebrowPaint: CSSObject = {
  ...kkTokens.eyebrow,
  m: 0,
  lineHeight: 1,
  whiteSpace: 'nowrap',
  color: 'text.disabled',
};

export const DOT_SIZE = '0.625rem';

export const liveDotPaintOf =
  (mode: KkLiveDeskMode) =>
  (theme: Theme): CSSObject => {
    const palette = (theme.vars ?? theme).palette;

    return {
      position: 'relative',
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: '50%',
      flexShrink: 0,
      backgroundColor:
        mode === 'live'
          ? palette.primary.main
          : mode === 'trial'
            ? palette.text.primary
            : palette.text.disabled,
      animation: mode === 'quiet' ? 'none' : kkTokens.motion.breath,
    };
  };

export const callInkOf =
  (tone: KkLiveDeskCallTone) =>
  (theme: Theme): CSSObject =>
    tone === 'quiet' ? { color: 'text.secondary' } : redInk(theme);
