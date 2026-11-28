import type { CSSObject, Theme } from '@mui/material/styles';
import { keyframes } from '@mui/material/styles';
import { kkTokens } from '../tokens';
import { focusRing } from './focus-ring';

const RISE_MS = 600;
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

export const REHEARSAL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const rise = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

export const rehearsalRise = (delayMs: number): CSSObject => ({
  animation: `${rise} ${RISE_MS}ms ${REHEARSAL_EASE} ${delayMs}ms both`,
  [REDUCED_MOTION]: { animation: 'none' },
});

export const rehearsalCard: CSSObject = {
  minWidth: 0,
  backgroundColor: 'background.paper',
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderColor: 'divider',
  borderRadius: `${kkTokens.radius.base}px`,
};

export const rehearsalReach = (theme: Theme): CSSObject => ({
  color: 'inherit',
  textAlign: 'left',
  textDecoration: 'none',
  cursor: 'pointer',
  ...focusRing(theme),
});
