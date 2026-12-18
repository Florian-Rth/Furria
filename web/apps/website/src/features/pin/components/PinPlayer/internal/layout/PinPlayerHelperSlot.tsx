import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const PinPlayerHelperSlot: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    sx={(theme) => ({
      typography: 'body1',
      height: `calc(${theme.typography.body1.lineHeight} * 2em)`,
      justifyContent: 'flex-end',
      alignItems: 'center',
      textAlign: 'center',
    })}
  >
    {children}
  </Stack>
);
