import GlobalStyles from '@mui/material/GlobalStyles';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from './kk-sx';

const PRINT_ATTRIBUTE = 'data-kk-print-sheet';

const printOnlySheet = {
  '@media print': {
    'body *': { visibility: 'hidden' },
    [`[${PRINT_ATTRIBUTE}], [${PRINT_ATTRIBUTE}] *`]: { visibility: 'visible' },
    [`[${PRINT_ATTRIBUTE}]`]: {
      position: 'absolute',
      inset: '0 0 auto 0',
      color: '#000',
      background: '#fff',
    },
  },
} as const;

interface KkPrintSheetProps extends PropsWithChildren {
  label: string;
  sx?: KkSx;
}

export const KkPrintSheet: FC<KkPrintSheetProps> = ({ label, sx, children }) => (
  <Stack
    component="section"
    aria-label={label}
    {...{ [PRINT_ATTRIBUTE]: true }}
    sx={[{ minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    <GlobalStyles styles={printOnlySheet} />
    {children}
  </Stack>
);
