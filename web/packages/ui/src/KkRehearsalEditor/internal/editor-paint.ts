import type { CSSObject, Theme } from '@mui/material/styles';
import { blueInkOf } from '../../internal/blue-ink';
import { focusRing } from '../../internal/focus-ring';
import { goldInkOf } from '../../internal/gold-ink';
import { kkTokens } from '../../tokens';

export type KkRehearsalEditorTone = 'quiet' | 'gold' | 'blue';

export const toneInkOf = (theme: Theme, tone: KkRehearsalEditorTone): CSSObject => {
  switch (tone) {
    case 'gold':
      return goldInkOf(theme);
    case 'blue':
      return blueInkOf(theme);
    case 'quiet':
      return { color: (theme.vars ?? theme).palette.text.secondary };
  }
};

export const editorChip = (theme: Theme): CSSObject => ({
  flexShrink: 0,
  minWidth: kkTokens.tapTarget,
  height: kkTokens.tapTarget,
  paddingInline: theme.spacing(1.25),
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

export const editorTile = (theme: Theme): CSSObject => {
  const palette = (theme.vars ?? theme).palette;

  return {
    minWidth: 0,
    borderRadius: `${kkTokens.radius.base}px`,
    borderWidth: kkTokens.line.hair,
    borderStyle: 'solid',
    borderColor: palette.divider,
    backgroundColor: palette.background.paper,
    color: palette.text.primary,
    transition: kkTokens.motion.press,
    '&:active': { transform: 'scale(0.97)' },
    '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
    ...focusRing(theme),
  };
};

export const editorMainTile = (theme: Theme): CSSObject => {
  const palette = (theme.vars ?? theme).palette;

  return {
    ...editorTile(theme),
    backgroundColor: palette.text.primary,
    borderColor: palette.text.primary,
    color: palette.background.paper,
  };
};
