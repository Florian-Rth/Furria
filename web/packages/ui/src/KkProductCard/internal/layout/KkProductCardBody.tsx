import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkProductCardBody: FC<PropsWithChildren> = ({ children }) => (
  <Stack data-kk-product-card-body sx={{ minWidth: 0, gap: 0.25, px: 0.25 }}>
    {children}
  </Stack>
);
