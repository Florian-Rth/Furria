import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalEditorNudgesProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorNudges: FC<KkRehearsalEditorNudgesProps> = ({ label, children }) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={{ minWidth: 0, gap: 0.75, justifyContent: 'center' }}
  >
    {children}
  </Stack>
);
