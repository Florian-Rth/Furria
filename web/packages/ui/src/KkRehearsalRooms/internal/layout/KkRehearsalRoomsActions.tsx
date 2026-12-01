import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { dividedTop, LATE_RISE_MS, roomRise } from '../room-paint';

export const KkRehearsalRoomsActions: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    sx={{
      ...dividedTop,
      flexWrap: 'wrap',
      gap: 1,
      px: 1.75,
      py: 1.75,
      ...roomRise(LATE_RISE_MS),
    }}
  >
    {children}
  </Stack>
);
