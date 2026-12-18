import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface LiveSectionHeadProps {
  title: string;
  count?: string;
}

export const LiveSectionHead: FC<LiveSectionHeadProps> = ({ title, count }) => (
  <Stack
    direction="row"
    sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 2, px: 0.5 }}
  >
    <KkEyebrow tone="muted">{title}</KkEyebrow>
    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
      {count}
    </Typography>
  </Stack>
);
