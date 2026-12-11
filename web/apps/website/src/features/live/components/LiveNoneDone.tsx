import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { NONE_DONE } from '@/features/live/live-copy';
import { LiveActMark } from './LiveActMark';

export const LiveNoneDone: FC = () => (
  <Stack
    component="li"
    direction="row"
    sx={{ alignItems: 'center', gap: 1.25, py: 1.5, pl: 2, pr: 1.5 }}
  >
    <LiveActMark done={false} />
    <Typography variant="subtitle2" component="span" sx={{ color: 'text.disabled', pl: 4.75 }}>
      {NONE_DONE}
    </Typography>
  </Stack>
);
