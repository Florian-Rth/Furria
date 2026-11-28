import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { LATE_RISE_MS, roomRise } from '../room-paint';

export const KkRehearsalRoomsActions: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    sx={{ flexWrap: 'wrap', gap: 1, px: 1.75, pb: 1.75, ...roomRise(LATE_RISE_MS) }}
  >
    {children}
  </Stack>
);
