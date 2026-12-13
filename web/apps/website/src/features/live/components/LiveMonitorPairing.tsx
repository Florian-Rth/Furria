import { kkTokens } from '@furria/ui/tokens';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { MONITOR_PAIRING_EYEBROW, MONITOR_PAIRING_HINT } from '@/features/live/live-copy';
import { MONITOR_TEXT_PAINT } from '@/features/live/live-paint';
import { pairingCodeOf } from '@/features/live/live-view';
import type { LiveMonitorPairing as Pairing } from '@/features/live/schemas';
import { LiveMonitorConnection } from './LiveMonitorConnection';
import { LiveMonitorTop } from './LiveMonitorTop';

interface LiveMonitorPairingProps {
  pairing: Pairing;
  connected: boolean;
}

export const LiveMonitorPairing: FC<LiveMonitorPairingProps> = ({ pairing, connected }) => {
  const code = pairingCodeOf(pairing);

  return (
    <>
      <LiveMonitorTop title={MONITOR_PAIRING_EYEBROW} detail={null} trailing={null} />
      <Stack sx={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, px: 6 }}>
        <Typography
          variant="poster"
          component="p"
          aria-live="polite"
          sx={{
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: kkTokens.type.tracking.section,
            textAlign: 'center',
          }}
        >
          {code}
        </Typography>
        <Typography
          variant="h1"
          component="p"
          sx={{
            ...MONITOR_TEXT_PAINT,
            fontWeight: 700,
            color: 'text.secondary',
            textAlign: 'center',
          }}
        >
          {MONITOR_PAIRING_HINT}
        </Typography>
      </Stack>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', px: 6, pb: 2.5 }}>
        <LiveMonitorConnection connected={connected} />
      </Stack>
    </>
  );
};
