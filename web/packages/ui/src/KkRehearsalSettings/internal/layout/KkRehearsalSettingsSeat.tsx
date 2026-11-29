import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

const ROW_HEIGHT = 7;

export const KkRehearsalSettingsSeat: FC<PropsWithChildren> = ({ children }) => (
  <Box component="li">
    <Stack
      direction="row"
      sx={(theme) => ({
        position: 'relative',
        alignItems: 'center',
        gap: 1.5,
        minHeight: theme.spacing(ROW_HEIGHT),
        pl: 1.25,
        pr: 1.5,
      })}
    >
      {children}
    </Stack>
  </Box>
);
