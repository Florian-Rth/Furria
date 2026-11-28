import type { CSSObject, Theme } from '@mui/material/styles';
import { rehearsalRise } from '../../internal/rehearsal-paint';
import { kkTokens } from '../../tokens';

const GO_HEIGHT = 7.5;
const GO_DELAY_MS = 120;

export const goPill = (theme: Theme): CSSObject => ({
  flexShrink: 0,
  minHeight: theme.spacing(GO_HEIGHT),
  paddingInline: theme.spacing(2.75),
  gap: theme.spacing(1.25),
  alignItems: 'center',
  justifyContent: 'flex-start',
  borderRadius: `${kkTokens.radius.pill}px`,
  ...rehearsalRise(GO_DELAY_MS),
});
