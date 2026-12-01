import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { FIGURE_INSET, FOOT_HEIGHT } from '../landing-frame';

export const KkRehearsalLandingFoot: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    sx={(theme) => ({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: theme.spacing(FOOT_HEIGHT),
      px: FIGURE_INSET,
      alignItems: 'center',
      gap: 1,
    })}
  >
    {children}
  </Stack>
);
