import { KkEyebrow } from '@furria/ui/KkEyebrow';
import type { KkSx } from '@furria/ui/kk-sx';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { MONITOR_PAIRING_EYEBROW, MONITOR_PAIRING_HINT } from '@/features/live/live-copy';
import { pairingCodeOf } from '@/features/live/live-view';
import type { LiveMonitorPairing as Pairing } from '@/features/live/schemas';

interface LiveMonitorPairingProps {
  pairing: Pairing;
  sx?: KkSx;
}

export const LiveMonitorPairing: FC<LiveMonitorPairingProps> = ({ pairing, sx }) => {
  const code = pairingCodeOf(pairing);

  return (
    <Stack
      sx={[
        { alignItems: 'center', justifyContent: 'center', gap: 3 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <KkEyebrow>{MONITOR_PAIRING_EYEBROW}</KkEyebrow>
      <Typography
        variant="display"
        component="p"
        aria-live="polite"
        sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'center' }}
      >
        {code}
      </Typography>
      <Typography variant="body1" sx={{ color: 'text.secondary', textAlign: 'center' }}>
        {MONITOR_PAIRING_HINT}
      </Typography>
    </Stack>
  );
};
