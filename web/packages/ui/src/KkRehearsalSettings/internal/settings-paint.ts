import type { CSSObject, Theme } from '@mui/material/styles';

export const FIELD_ROW_HEIGHT = 6.5;
const SEAT_ROW_HEIGHT = 7;

export const seatRow = (theme: Theme): CSSObject => ({
  alignItems: 'center',
  gap: theme.spacing(1.5),
  minHeight: theme.spacing(SEAT_ROW_HEIGHT),
  paddingLeft: theme.spacing(1.25),
  paddingRight: theme.spacing(1.5),
});
