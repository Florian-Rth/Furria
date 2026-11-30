import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { kkTokens } from '../../../tokens';

const PICTURE_RATIO = '4 / 3';
const PICTURE_MOST_HEIGHT = '50dvh';

export const KkRehearsalStepPicture: FC<PropsWithChildren> = ({ children }) => (
  <Box
    sx={{
      position: 'relative',
      alignSelf: 'center',
      width: `min(100%, calc(${PICTURE_MOST_HEIGHT} * ${PICTURE_RATIO}))`,
      aspectRatio: PICTURE_RATIO,
      borderRadius: `${kkTokens.radius.base}px`,
      backgroundColor: 'background.default',
      isolation: 'isolate',
    }}
  >
    {children}
  </Box>
);
