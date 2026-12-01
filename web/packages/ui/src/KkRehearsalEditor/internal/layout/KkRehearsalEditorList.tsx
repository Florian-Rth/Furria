import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalList } from '../../../internal/rehearsal-paint';

interface KkRehearsalEditorListProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorList: FC<KkRehearsalEditorListProps> = ({ label, children }) => (
  <Box component="ul" aria-label={label} sx={rehearsalList}>
    {children}
  </Box>
);
