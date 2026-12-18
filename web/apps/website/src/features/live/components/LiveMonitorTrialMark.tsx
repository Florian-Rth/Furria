import { kkTokens } from '@furria/ui/tokens';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { TRIAL_MARK } from '@/features/live/live-copy';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

export const LiveMonitorTrialMark: FC = () => (
  <Stack
    role="note"
    data-live-trial
    sx={{
      flexShrink: 0,
      px: 3,
      py: 1.5,
      borderRadius: `${kkTokens.radius.base}px`,
      bgcolor: 'text.primary',
      color: 'background.default',
    }}
  >
    <LiveMonitorEyebrow tone="ink" sx={{ color: 'inherit' }}>
      {TRIAL_MARK}
    </LiveMonitorEyebrow>
  </Stack>
);
