import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalEditorRailProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalEditorRail: FC<KkRehearsalEditorRailProps> = ({ label, children }) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={{
      flexShrink: 0,
      minWidth: 0,
      gap: 0.75,
      overflowX: 'auto',
      scrollSnapType: 'x proximity',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
    }}
  >
    {children}
  </Stack>
);
