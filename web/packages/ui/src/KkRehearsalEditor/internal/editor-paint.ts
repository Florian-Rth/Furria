import type { CSSObject, Theme } from '@mui/material/styles';
import { focusRing } from '../../internal/focus-ring';
import { goldInkOf } from '../../internal/gold-ink';
import { kkTokens } from '../../tokens';

export type KkRehearsalEditorTone = 'quiet' | 'gold';

export const toneInkOf = (theme: Theme, tone: KkRehearsalEditorTone): CSSObject => {
  switch (tone) {
    case 'gold':
      return goldInkOf(theme);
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
