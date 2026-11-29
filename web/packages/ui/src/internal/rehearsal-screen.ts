import type { CSSObject } from '@mui/material/styles';
import { trackEdgeOf } from '../KkShell/internal/track-edge';

export const rehearsalScreen: CSSObject = {
  position: 'relative',
  width: '100%',
  maxWidth: '48rem',
  minWidth: 0,
  height: `calc(100dvh - ${trackEdgeOf('top')} - ${trackEdgeOf('bottom')})`,
  marginInline: 'auto',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  touchAction: 'manipulation',
};
