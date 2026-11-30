import Box from '@mui/material/Box';
import type { FC } from 'react';
import { LANE_VARS, stepsTop } from '../timeline-paint';
import type { KkTimelineWalkBand } from './KkTimelineWalk';
import { KkTimelineWalk } from './KkTimelineWalk';

interface KkTimelineWalksProps {
  walks: readonly KkTimelineWalkBand[];
  selectedKey: string | null;
}

export const KkTimelineWalks: FC<KkTimelineWalksProps> = ({ walks, selectedKey }) => {
  const bands = walks.map((walk) => (
    <KkTimelineWalk key={walk.key} walk={walk} selected={walk.key === selectedKey} />
  ));

  return (
    <Box
      aria-hidden
      data-kk-timeline-walks
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: stepsTop,
        height: `var(${LANE_VARS.steps})`,
        pointerEvents: 'none',
      }}
    >
      {bands}
    </Box>
  );
};
