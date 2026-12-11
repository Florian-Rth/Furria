import { kkTokens } from '@furria/ui/tokens';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface LiveMonitorProgressProps {
  label: string;
}

export const LiveMonitorProgress: FC<LiveMonitorProgressProps> = ({ label }) => (
  <Typography
    variant="h3"
    component="p"
    sx={{ fontFamily: kkTokens.font.body, fontWeight: 800, whiteSpace: 'nowrap' }}
  >
    {label}
  </Typography>
);
