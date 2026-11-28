import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalCard, rehearsalRise } from '../../../internal/rehearsal-paint';

const STAGE_DELAY_MS = 100;

export const KkRehearsalLandingStage: FC<PropsWithChildren> = ({ children }) => (
  <Box sx={{ ...rehearsalCard, position: 'relative', ...rehearsalRise(STAGE_DELAY_MS) }}>
    {children}
  </Box>
);
