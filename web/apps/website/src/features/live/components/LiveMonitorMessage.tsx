import type { KkSx } from '@furria/ui/kk-sx';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface LiveMonitorMessageProps {
  text: string;
  sx?: KkSx;
}

export const LiveMonitorMessage: FC<LiveMonitorMessageProps> = ({ text, sx }) => (
  <Stack
    role="status"
    sx={[{ alignItems: 'center', justifyContent: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    <Typography variant="h3" component="p" sx={{ color: 'text.secondary' }}>
      {text}
    </Typography>
  </Stack>
);
