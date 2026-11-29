import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalEditorToolsProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorTools: FC<KkRehearsalEditorToolsProps> = ({ label, children }) => (
  <Stack
    role="group"
    aria-label={label}
    sx={{ flexShrink: 0, minHeight: '5.75rem', gap: 0.75, justifyContent: 'flex-end' }}
  >
    {children}
  </Stack>
);
