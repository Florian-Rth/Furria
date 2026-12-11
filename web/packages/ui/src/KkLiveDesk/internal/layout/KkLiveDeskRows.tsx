import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkLiveDeskRows: FC<PropsWithChildren> = ({ children }) => (
  <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0, minWidth: 0 }}>
    {children}
  </Stack>
);
