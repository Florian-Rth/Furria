import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemHead: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    data-kk-line-item-head
    sx={{ minWidth: 0, gap: 1, alignItems: 'baseline', justifyContent: 'space-between' }}
  >
    {children}
  </Stack>
);
