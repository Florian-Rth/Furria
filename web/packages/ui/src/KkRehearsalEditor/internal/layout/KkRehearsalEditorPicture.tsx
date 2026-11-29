import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalPicture } from '../../../internal/rehearsal-paint';

interface KkRehearsalEditorPictureProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorPicture: FC<KkRehearsalEditorPictureProps> = ({
  label,
  children,
}) => (
  <Box role="group" aria-label={label} sx={{ ...rehearsalPicture, minHeight: '7.5rem' }}>
    {children}
  </Box>
);
