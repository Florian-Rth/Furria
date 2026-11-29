import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalEditorReadoutProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorReadout: FC<KkRehearsalEditorReadoutProps> = ({
  label,
  children,
}) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={{ minWidth: 0, gap: 0.5, justifyContent: 'space-between', px: 0.5 }}
  >
    {children}
  </Stack>
);
