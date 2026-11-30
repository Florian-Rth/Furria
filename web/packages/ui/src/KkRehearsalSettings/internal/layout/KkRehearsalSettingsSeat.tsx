import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { seatRow } from '../settings-paint';

export const KkRehearsalSettingsSeat: FC<PropsWithChildren> = ({ children }) => (
  <Box component="li">
    <Stack direction="row" sx={seatRow}>
      {children}
    </Stack>
  </Box>
);
