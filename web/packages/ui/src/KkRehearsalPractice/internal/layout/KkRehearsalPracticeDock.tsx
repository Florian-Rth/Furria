import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalCard } from '../../../internal/rehearsal-paint';
import { kkTokens } from '../../../tokens';

interface KkRehearsalPracticeDockProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalPracticeDock: FC<KkRehearsalPracticeDockProps> = ({ label, children }) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={{
      ...rehearsalCard,
      flexShrink: 0,
      minHeight: '5rem',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 0.25,
      px: 1,
      borderRadius: `${kkTokens.radius.pill}px`,
    }}
  >
    {children}
  </Stack>
);
