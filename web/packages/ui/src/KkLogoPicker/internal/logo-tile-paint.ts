import type { CSSObject, Theme } from '@mui/material/styles';
import { focusRing } from '../../internal/focus-ring';
import { kkTokens } from '../../tokens';

const RING_GAP = 2;

export const LOGO_TILE_WIDTH = '5rem';

export const logoTilePaint = (theme: Theme): CSSObject => ({
  width: LOGO_TILE_WIDTH,
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: theme.spacing(0.75),
  borderRadius: `${kkTokens.radius.base * 0.75}px`,
  color: (theme.vars ?? theme).palette.text.secondary,
  ...focusRing(theme),
  '&[aria-pressed="true"]': { color: (theme.vars ?? theme).palette.text.primary },
  '&[aria-pressed="true"] [data-kk-logo-face]': {
    boxShadow: `0 0 0 ${RING_GAP}px ${(theme.vars ?? theme).palette.background.paper}, 0 0 0 ${RING_GAP + kkTokens.line.section}px ${(theme.vars ?? theme).palette.primary.main}`,
  },
  '&.Mui-disabled [data-kk-logo-face]': { opacity: 0.55 },
});

export const logoFacePaint = (theme: Theme): CSSObject => ({
  position: 'relative',
  width: '3.5rem',
  height: '3.5rem',
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  padding: theme.spacing(0.75),
  backgroundColor: (theme.vars ?? theme).palette.grey[200],
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderColor: (theme.vars ?? theme).palette.divider,
});

export const logoRemovePaint = (theme: Theme): CSSObject => ({
  position: 'absolute',
  top: theme.spacing(-0.75),
  right: theme.spacing(-0.25),
  backgroundColor: (theme.vars ?? theme).palette.background.paper,
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderColor: (theme.vars ?? theme).palette.divider,
  '&:hover': { backgroundColor: (theme.vars ?? theme).palette.background.paper },
});
