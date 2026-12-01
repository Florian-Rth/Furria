import Box from '@mui/material/Box';
import type { FC } from 'react';
import { inkWash } from '../../../internal/ink-wash';
import { kkTokens } from '../../../tokens';
import { LANE_VARS, stepsTop } from '../timeline-paint';
import type { KkTimelineTickMark } from './KkTimelineTick';
import { KkTimelineTick } from './KkTimelineTick';

interface KkTimelineTicksProps {
  ticks: readonly KkTimelineTickMark[];
  activeKey: number | null;
}

export const KkTimelineTicks: FC<KkTimelineTicksProps> = ({ ticks, activeKey }) => {
  const marks = ticks.map((tick) => (
    <KkTimelineTick key={tick.key} tick={tick} active={tick.key === activeKey} />
  ));

  return (
    <Box
      aria-hidden
      data-kk-timeline-ticks
      sx={(theme) => ({
        position: 'absolute',
        left: 0,
        right: 0,
        top: stepsTop,
        height: `var(${LANE_VARS.steps})`,
        borderTopWidth: kkTokens.line.hair,
        borderTopStyle: 'solid',
        borderTopColor: 'divider',
        backgroundColor: inkWash(theme, '3%'),
        pointerEvents: 'none',
      })}
    >
      {marks}
    </Box>
  );
};
