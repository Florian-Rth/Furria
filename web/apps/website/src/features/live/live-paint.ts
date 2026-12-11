import { kkTokens } from '@furria/ui/tokens';
import type { CSSObject, Theme } from '@mui/material/styles';

const INK_TINT_PERCENT = 7;

export const inkTintOf = (theme: Theme, percent: number = INK_TINT_PERCENT): string =>
  `color-mix(in srgb, ${(theme.vars ?? theme).palette.text.primary} ${percent}%, transparent)`;

export const inkTintPaint = (theme: Theme): CSSObject => ({ backgroundColor: inkTintOf(theme) });

export const MONITOR_TEXT_PAINT = { fontFamily: kkTokens.font.body, fontWeight: 800 } as const;
