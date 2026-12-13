import { kkTokens } from '@furria/ui/tokens';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface LiveListPanelProps extends PropsWithChildren {
  label: string;
}

export const LiveListPanel: FC<LiveListPanelProps> = ({ label, children }) => (
  <Stack
    component="ol"
    aria-label={label}
    sx={{
      m: 0,
      p: 0,
      listStyle: 'none',
      minWidth: 0,
      bgcolor: 'background.paper',
      border: 1,
      borderColor: 'divider',
      borderRadius: `${kkTokens.radius.base}px`,
      overflow: 'clip',
    }}
  >
    {children}
  </Stack>
);
