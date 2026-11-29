import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalScreen } from '../../../internal/rehearsal-screen';

interface KkRehearsalEditorRootProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorRoot: FC<KkRehearsalEditorRootProps> = ({ label, children }) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-editor
    sx={{ ...rehearsalScreen, gap: 1.25 }}
  >
    {children}
  </Stack>
);
