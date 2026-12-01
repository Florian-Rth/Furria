import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalEditorSectionProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorSection: FC<KkRehearsalEditorSectionProps> = ({
  label,
  children,
}) => (
  <Stack role="group" aria-label={label} sx={{ flexShrink: 0, minWidth: 0, gap: 0.75 }}>
    {children}
  </Stack>
);
