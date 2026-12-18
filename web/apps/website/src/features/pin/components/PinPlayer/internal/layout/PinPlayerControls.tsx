import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren, ReactNode } from 'react';

interface PinPlayerControlsProps extends PropsWithChildren {
  start: ReactNode;
  end: ReactNode;
}

export const PinPlayerControls: FC<PinPlayerControlsProps> = ({ start, end, children }) => (
  <Stack
    direction="row"
    sx={{
      alignItems: 'flex-start',
      justifyContent: 'center',
      flexWrap: 'wrap',
      columnGap: 2,
      rowGap: 1,
      pointerEvents: 'auto',
    }}
  >
    {start}
    <Stack
      sx={(theme) => ({
        flex: 1,
        maxWidth: { xs: theme.spacing(40), md: theme.spacing(48) },
        minWidth: 0,
      })}
    >
      {children}
    </Stack>
    {end}
  </Stack>
);
