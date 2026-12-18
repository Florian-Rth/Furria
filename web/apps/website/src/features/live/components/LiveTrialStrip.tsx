import { kkTokens } from '@furria/ui/tokens';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { TRIAL_MARK } from '@/features/live/live-copy';

export const LiveTrialStrip: FC = () => (
  <Stack
    role="note"
    data-live-trial
    sx={{
      alignItems: 'center',
      py: 1,
      borderRadius: `${kkTokens.radius.base}px`,
      bgcolor: 'text.primary',
      color: 'background.default',
    }}
  >
    <Typography
      variant="subtitle2"
      component="p"
      sx={{ ...kkTokens.eyebrow, textTransform: 'uppercase' }}
    >
      {TRIAL_MARK}
    </Typography>
  </Stack>
);
