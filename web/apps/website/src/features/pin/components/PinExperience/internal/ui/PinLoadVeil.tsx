import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { DARKROOM_TRACK_WIDTH } from '@/lib/seo/darkroom-shell';
import { PIN_LOAD_COPY } from '../../../../pin-content';
import { PIN_LAYERS } from '../../../../pin-layers';
import { PIN_GOLD } from '../../../../pin-palette';
import { usePinLoadProgress } from '../logic/use-pin-load-progress';

interface PinLoadVeilProps {
  visible: boolean;
}

const SLOW_LINE_DELAY = '6s';

export const PinLoadVeil: FC<PinLoadVeilProps> = ({ visible }) => {
  const veilState = visible ? 'shown' : 'gone';
  const progressRef = usePinLoadProgress();

  return (
    <Stack
      aria-hidden={!visible}
      data-veil={veilState}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: PIN_LAYERS.veil,
        bgcolor: 'common.black',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        transition: 'opacity 0.15s linear, visibility 0s linear 0.15s',
        '&[data-veil="gone"]': { opacity: 0, visibility: 'hidden', pointerEvents: 'none' },
        '@keyframes pin-slow-line': { from: { opacity: 0 }, to: { opacity: 1 } },
      }}
    >
      <Box
        ref={progressRef}
        role="progressbar"
        aria-label={PIN_LOAD_COPY.label}
        aria-valuemin={0}
        aria-valuemax={100}
        sx={{
          position: 'relative',
          width: DARKROOM_TRACK_WIDTH,
          height: kkTokens.line.hair,
          bgcolor: 'divider',
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            bgcolor: PIN_GOLD,
            transformOrigin: 'left center',
            transform: 'scaleX(var(--pin-load, 0))',
            transition: 'transform 0.2s linear',
          },
        }}
      />
      <Typography
        variant="overline"
        sx={{
          ...kkTokens.eyebrow,
          color: 'text.secondary',
          opacity: 0,
          animation: `pin-slow-line 1.2s ease ${SLOW_LINE_DELAY} forwards`,
          '[data-veil="gone"] > &': { animation: 'none', opacity: 0 },
        }}
      >
        {PIN_LOAD_COPY.slow}
      </Typography>
    </Stack>
  );
};
