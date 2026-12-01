import type { CSSObject } from '@mui/material/styles';
import { rehearsalCard } from '../../internal/rehearsal-paint';

export const tileFrame: CSSObject = {
  ...rehearsalCard,
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  px: 1.75,
  py: 1.5,
};
