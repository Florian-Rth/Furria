import Box from '@mui/material/Box';
import type { FC } from 'react';
import type { KkTimelineSpan } from '../timeline-paint';
import { spanPlaceOf, WAVE_EDGES, WAVE_HEIGHT, wavePathOf } from '../timeline-paint';

interface KkTimelinePlayedProps {
  bars: readonly number[];
  span: KkTimelineSpan;
}

export const KkTimelinePlayed: FC<KkTimelinePlayedProps> = ({ bars, span }) => {
  const path = wavePathOf(bars);
  const view = `0 0 ${Math.max(1, bars.length)} ${WAVE_HEIGHT}`;

  return (
    <Box
      aria-hidden
      data-kk-timeline-played
      style={spanPlaceOf(span)}
      sx={{
        position: 'absolute',
        ...WAVE_EDGES,
        pointerEvents: 'none',
      }}
    >
      <Box
        component="svg"
        viewBox={view}
        preserveAspectRatio="none"
        sx={(theme) => ({
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          fill: (theme.vars ?? theme).palette.text.primary,
        })}
      >
        <path d={path} />
      </Box>
    </Box>
  );
};
