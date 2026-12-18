import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemFoot: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    data-kk-line-item-foot
    sx={{
      minWidth: 0,
      gap: 1,
      pt: 0.75,
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
    }}
  >
    {children}
  </Stack>
);
