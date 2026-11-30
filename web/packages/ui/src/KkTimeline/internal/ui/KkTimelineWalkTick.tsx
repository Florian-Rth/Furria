import Box from '@mui/material/Box';
import type { FC } from 'react';
import { spanPlaceOf } from '../timeline-paint';
import type { KkTimelineWalkBand } from './KkTimelineWalk';

interface KkTimelineWalkTickProps {
  walk: KkTimelineWalkBand;
  selected: boolean;
}

export const KkTimelineWalkTick: FC<KkTimelineWalkTickProps> = ({ walk, selected }) => {
  const place = spanPlaceOf(walk);

  return (
    <Box
      component="span"
      data-kk-timeline-walk={walk.key}
      data-selected={selected}
      style={place}
      sx={(theme) => ({
        position: 'absolute',
        bottom: 0,
        height: '45%',
        backgroundColor: (theme.vars ?? theme).palette.info.main,
        '&[data-selected="true"]': { height: '100%' },
      })}
    />
  );
};
