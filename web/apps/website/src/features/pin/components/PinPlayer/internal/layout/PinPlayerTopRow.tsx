import Stack from '@mui/material/Stack';
import type { FC, ReactNode } from 'react';

interface PinPlayerTopRowProps {
  start?: ReactNode;
  end: ReactNode;
}

export const PinPlayerTopRow: FC<PinPlayerTopRowProps> = ({ start, end }) => (
  <Stack
    direction="row"
    sx={(theme) => ({
      minHeight: theme.spacing(6),
      alignItems: 'center',
      justifyContent: 'space-between',
      pointerEvents: 'auto',
    })}
  >
    <Stack direction="row" sx={{ alignItems: 'center', minWidth: 0 }}>
      {start}
    </Stack>
    {end}
  </Stack>
);
