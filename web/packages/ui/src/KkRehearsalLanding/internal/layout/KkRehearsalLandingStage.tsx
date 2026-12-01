import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalCard, rehearsalRise } from '../../../internal/rehearsal-paint';

const STAGE_DELAY_MS = 100;
const LEAST_HEIGHT = 20;

export const KkRehearsalLandingStage: FC<PropsWithChildren> = ({ children }) => (
  <Box
    sx={(theme) => ({
      ...rehearsalCard,
      position: 'relative',
      flex: '1 1 0',
      minWidth: 0,
      minHeight: theme.spacing(LEAST_HEIGHT),
      ...rehearsalRise(STAGE_DELAY_MS),
    })}
  >
    {children}
  </Box>
);
