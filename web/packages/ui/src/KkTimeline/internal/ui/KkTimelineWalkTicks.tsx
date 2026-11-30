import Box from '@mui/material/Box';
import type { FC } from 'react';
import { LANE_VARS, stepsTop } from '../timeline-paint';
import type { KkTimelineWalkBand } from './KkTimelineWalk';
import { KkTimelineWalkTick } from './KkTimelineWalkTick';

interface KkTimelineWalkTicksProps {
  walks: readonly KkTimelineWalkBand[];
  selectedKey: string | null;
}

export const KkTimelineWalkTicks: FC<KkTimelineWalkTicksProps> = ({ walks, selectedKey }) => {
  const marks = walks.map((walk) => (
    <KkTimelineWalkTick key={walk.key} walk={walk} selected={walk.key === selectedKey} />
  ));

  return (
    <Box
      aria-hidden
      data-kk-timeline-walk-ticks
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: stepsTop,
        height: `var(${LANE_VARS.steps})`,
        pointerEvents: 'none',
      }}
    >
      {marks}
    </Box>
  );
};
