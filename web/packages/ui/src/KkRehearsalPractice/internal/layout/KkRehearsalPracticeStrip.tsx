import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalPracticeStrip: FC<PropsWithChildren> = ({ children }) => (
  <Box sx={{ flexShrink: 0, minWidth: 0 }}>{children}</Box>
);
