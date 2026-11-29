import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalPicture } from '../../../internal/rehearsal-paint';

const VIDEO_FRAME = '16 / 9';

interface KkRehearsalEditorMiniProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorMini: FC<KkRehearsalEditorMiniProps> = ({ label, children }) => (
  <Box
    role="group"
    aria-label={label}
    sx={{ ...rehearsalPicture, flex: '0 0 auto', aspectRatio: VIDEO_FRAME }}
  >
    {children}
  </Box>
);
