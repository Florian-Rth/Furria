import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalPicture } from '../../../internal/rehearsal-paint';
import { TRACK_SIDE_BLEED } from '../../../KkShell/internal/track-edge';

interface KkRehearsalEditorStageProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorStage: FC<KkRehearsalEditorStageProps> = ({ label, children }) => (
  <Box
    role="group"
    aria-label={label}
    sx={(theme) => ({
      ...rehearsalPicture,
      minHeight: '7.5rem',
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      [theme.breakpoints.down('sm')]: TRACK_SIDE_BLEED,
    })}
  >
    {children}
  </Box>
);
