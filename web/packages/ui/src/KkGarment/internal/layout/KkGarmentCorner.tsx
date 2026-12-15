import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, PropsWithChildren } from 'react';

const cornerPaint = (theme: Theme): CSSObject => ({
  position: 'absolute',
  top: theme.spacing(1),
  left: theme.spacing(1),
  gap: theme.spacing(0.625),
  alignItems: 'flex-start',
});

export const KkGarmentCorner: FC<PropsWithChildren> = ({ children }) => (
  <Stack data-kk-garment-corner sx={cornerPaint}>
    {children}
  </Stack>
);
