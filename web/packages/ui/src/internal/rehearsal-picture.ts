import type { CSSObject, Theme } from '@mui/material/styles';
import { kkTokens } from '../tokens';

export const INSET_SIDE = 14;
export const INSET_GAP = 1.25;

export type RehearsalLayerPlace = 'main' | 'inset' | 'off';

const palette = (theme: Theme) => (theme.vars ?? theme).palette;

export const placePaintOf = (place: RehearsalLayerPlace, theme: Theme): CSSObject => {
  if (place === 'main') {
    return { inset: 0, zIndex: 1, borderRadius: 'inherit' };
  }

  return {
    right: theme.spacing(INSET_GAP),
    bottom: theme.spacing(INSET_GAP),
    width: theme.spacing(INSET_SIDE),
    height: theme.spacing(INSET_SIDE),
    zIndex: 2,
    borderRadius: `${kkTokens.radius.base / 2}px`,
    backgroundColor: palette(theme).background.paper,
    boxShadow: kkTokens.shadow.floating,
    ...(place === 'off' ? { visibility: 'hidden' } : {}),
  };
};
