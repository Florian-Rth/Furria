import type { CSSObject, Theme } from '@mui/material/styles';
import { rehearsalCard, rehearsalRise } from '../../internal/rehearsal-paint';

const ROW_HEIGHT = 6;
const STEPS_DELAY_MS = 240;

export const stepsRow = (theme: Theme): CSSObject => ({
  ...rehearsalCard,
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  minHeight: theme.spacing(ROW_HEIGHT),
  px: 1.75,
  gap: 1.5,
  justifyContent: 'flex-start',
  ...rehearsalRise(STEPS_DELAY_MS),
});
