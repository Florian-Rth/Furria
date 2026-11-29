import Box from '@mui/material/Box';
import type { FC } from 'react';
import { rehearsalEdgeBar } from '../../../internal/rehearsal-paint';

export const KkRehearsalSettingsSeatMark: FC = () => (
  <Box component="span" aria-hidden sx={rehearsalEdgeBar} />
);
