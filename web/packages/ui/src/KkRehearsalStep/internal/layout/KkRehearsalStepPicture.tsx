import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { kkTokens } from '../../../tokens';

const PICTURE_RATIO = '4 / 3';

export const KkRehearsalStepPicture: FC<PropsWithChildren> = ({ children }) => (
  <Box
    sx={{
      position: 'relative',
      aspectRatio: PICTURE_RATIO,
      borderRadius: `${kkTokens.radius.base}px`,
      backgroundColor: 'background.default',
      isolation: 'isolate',
    }}
  >
    {children}
  </Box>
);
