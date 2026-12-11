import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { MONITOR_CONNECTING, MONITOR_PAIRING_EYEBROW } from '@/features/live/live-copy';
import { MONITOR_TEXT_PAINT } from '@/features/live/live-paint';
import { LiveMonitorConnection } from './LiveMonitorConnection';
import { LiveMonitorTop } from './LiveMonitorTop';

interface LiveMonitorConnectingProps {
  connected: boolean;
}

export const LiveMonitorConnecting: FC<LiveMonitorConnectingProps> = ({ connected }) => (
  <>
    <LiveMonitorTop title={MONITOR_PAIRING_EYEBROW} detail={null} trailing={null} />
    <Stack role="status" sx={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Typography
        variant="display"
        component="p"
        sx={{ ...MONITOR_TEXT_PAINT, fontWeight: 700, color: 'text.secondary' }}
      >
        {MONITOR_CONNECTING}
      </Typography>
    </Stack>
    <Stack direction="row" sx={{ justifyContent: 'flex-end', px: 6, pb: 2.5 }}>
      <LiveMonitorConnection connected={connected} />
    </Stack>
  </>
);
