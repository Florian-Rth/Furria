import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren, ReactNode } from 'react';

interface KkRehearsalEditorPlayRowProps extends PropsWithChildren {
  play: ReactNode;
}

export const KkRehearsalEditorPlayRow: FC<KkRehearsalEditorPlayRowProps> = ({ play, children }) => (
  <Stack direction="row" sx={{ flexShrink: 0, minWidth: 0, alignItems: 'center', gap: 1 }}>
    {play}
    <Stack sx={{ flex: 1, minWidth: 0 }}>{children}</Stack>
  </Stack>
);
