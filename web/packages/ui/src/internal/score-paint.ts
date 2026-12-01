import type { CSSObject } from '@mui/material/styles';

const PERCENT = 100;

export const SCORE_FIGURES: CSSObject = {
  fontVariantNumeric: 'tabular-nums lining-nums',
};

export const percentOf = (share: number): string => `${(share * PERCENT).toFixed(3)}%`;
