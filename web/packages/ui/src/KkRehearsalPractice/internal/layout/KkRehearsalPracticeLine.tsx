import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalPracticeLineProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalPracticeLine: FC<KkRehearsalPracticeLineProps> = ({ label, children }) => (
  <Stack
    direction="row"
    role="status"
    aria-label={label}
    sx={{
      flexShrink: 0,
      minHeight: '2.5rem',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 1,
      px: 0.25,
    }}
  >
    {children}
  </Stack>
);
