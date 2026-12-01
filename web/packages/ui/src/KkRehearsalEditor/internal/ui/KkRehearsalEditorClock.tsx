import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

interface KkRehearsalEditorClockProps {
  label: string;
  time: string;
}

export const KkRehearsalEditorClock: FC<KkRehearsalEditorClockProps> = ({ label, time }) => (
  <Stack sx={{ alignItems: 'center', minWidth: 0 }}>
    <Typography
      component="span"
      variant="caption"
      sx={{ ...kkTokens.eyebrow, color: 'text.secondary', textTransform: 'uppercase' }}
    >
      {label}
    </Typography>
    <Typography
      component="span"
      variant="h1"
      sx={{ lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}
    >
      {time}
    </Typography>
  </Stack>
);
