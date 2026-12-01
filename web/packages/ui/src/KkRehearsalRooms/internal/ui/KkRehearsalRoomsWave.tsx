import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { keyframes } from '@mui/material/styles';
import type { FC } from 'react';
import { WAVE_BARS } from '../../../internal/rehearsal-wave';
import { ROOM_EASE, withoutMotion } from '../room-paint';

const BAR_MS = 500;
const WAVE_MASK = 'linear-gradient(to right, transparent 0, #000 55%, #000 85%, transparent 100%)';

const grow = keyframes`
  from { transform: scaleY(0.1); }
  to { transform: scaleY(1); }
`;

const bars = WAVE_BARS.map((bar) => (
  <Box
    key={bar.key}
    component="span"
    sx={{
      flex: 1,
      height: bar.height,
      borderRadius: '1px',
      backgroundColor: 'text.primary',
      transformOrigin: 'center',
      animation: `${grow} ${BAR_MS}ms ${ROOM_EASE} ${bar.delay} both`,
      ...withoutMotion,
    }}
  />
));

export const KkRehearsalRoomsWave: FC = () => (
  <Stack
    component="span"
    direction="row"
    aria-hidden
    sx={{
      position: 'absolute',
      right: 0,
      top: 16,
      bottom: 16,
      width: '50%',
      zIndex: -1,
      alignItems: 'center',
      gap: '2px',
      opacity: 0.09,
      maskImage: WAVE_MASK,
      WebkitMaskImage: WAVE_MASK,
    }}
  >
    {bars}
  </Stack>
);
