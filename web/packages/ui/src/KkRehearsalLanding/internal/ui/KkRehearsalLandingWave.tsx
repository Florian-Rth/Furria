import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { keyframes } from '@mui/material/styles';
import type { FC } from 'react';
import { REHEARSAL_EASE } from '../../../internal/rehearsal-paint';
import { WAVE_BARS } from '../../../internal/rehearsal-wave';

const MINI_BARS = WAVE_BARS.slice(0, 24);
const MINI_WIDTH = 9;
const MINI_HEIGHT = 2.5;
const BAR_MS = 500;
const ROW_DELAY_MS = 240;
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const grow = keyframes`
  from { transform: scaleY(0.1); }
  to { transform: scaleY(1); }
`;

type WaveInk = 'text.secondary' | 'text.disabled';

interface KkRehearsalLandingWaveProps {
  ink: WaveInk;
}

export const KkRehearsalLandingWave: FC<KkRehearsalLandingWaveProps> = ({ ink }) => {
  const bars = MINI_BARS.map((bar) => (
    <Box
      key={bar.key}
      component="span"
      sx={{
        flex: 1,
        height: bar.height,
        borderRadius: '1px',
        backgroundColor: ink,
        transformOrigin: 'center',
        animation: `${grow} ${BAR_MS}ms ${REHEARSAL_EASE} calc(${ROW_DELAY_MS}ms + ${bar.delay}) both`,
        [REDUCED_MOTION]: { animation: 'none' },
      }}
    />
  ));

  return (
    <Stack
      direction="row"
      component="span"
      aria-hidden
      sx={(theme) => ({
        alignItems: 'center',
        gap: '1.5px',
        flexShrink: 0,
        width: theme.spacing(MINI_WIDTH),
        height: theme.spacing(MINI_HEIGHT),
      })}
    >
      {bars}
    </Stack>
  );
};
