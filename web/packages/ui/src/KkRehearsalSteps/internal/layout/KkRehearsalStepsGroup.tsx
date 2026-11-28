import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalCard } from '../../../internal/rehearsal-paint';
import { kkTokens } from '../../../tokens';

export const KkRehearsalStepsGroup: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    component="ol"
    sx={{
      ...rehearsalCard,
      m: 0,
      p: 0,
      listStyle: 'none',
      '& > * + *': {
        borderTopWidth: kkTokens.line.hair,
        borderTopStyle: 'solid',
        borderTopColor: 'divider',
      },
    }}
  >
    {children}
  </Stack>
);
