import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemBody: FC<PropsWithChildren> = ({ children }) => (
  <Stack data-kk-line-item-body sx={{ flex: '1 1 auto', minWidth: 0, gap: 0.25 }}>
    {children}
  </Stack>
);
