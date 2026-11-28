import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { kkTokens } from '../../../tokens';

interface KkOrderPickRootProps extends PropsWithChildren {
  label: string;
}

export const KkOrderPickRoot: FC<KkOrderPickRootProps> = ({ label, children }) => (
  <Stack
    component="ul"
    aria-label={label}
    sx={{
      m: 0,
      p: 0,
      listStyle: 'none',
      minWidth: 0,
      borderWidth: kkTokens.line.hair,
      borderStyle: 'solid',
      borderColor: 'divider',
      borderRadius: `${kkTokens.radius.base}px`,
      '& > li + li': {
        borderTopWidth: kkTokens.line.hair,
        borderTopStyle: 'solid',
        borderTopColor: 'divider',
      },
    }}
  >
    {children}
  </Stack>
);
