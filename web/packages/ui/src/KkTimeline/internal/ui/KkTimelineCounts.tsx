import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { inkWash } from '../../../internal/ink-wash';
import { percentOf } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { WAVE_EDGES } from '../timeline-paint';

export interface KkTimelineCountTick {
  share: number;
  first: boolean;
}

interface KkTimelineCountsProps {
  ticks: readonly KkTimelineCountTick[];
}

const FIRST_INK = '55%';
const COUNT_INK = '22%';

const tickLineOf = (theme: Theme, first: boolean): string =>
  first
    ? `${kkTokens.line.section}px solid ${inkWash(theme, FIRST_INK)}`
    : `${kkTokens.line.hair}px solid ${inkWash(theme, COUNT_INK)}`;

export const KkTimelineCounts: FC<KkTimelineCountsProps> = ({ ticks }) => {
  const lines = ticks.map((tick) => (
    <Box
      key={tick.share}
      component="span"
      data-kk-timeline-count={tick.first ? 'first' : 'count'}
      style={{ left: percentOf(tick.share) }}
      sx={(theme) => ({
        position: 'absolute',
        top: 0,
        bottom: 0,
        borderLeft: tickLineOf(theme, tick.first),
      })}
    />
  ));

  return (
    <Box
      aria-hidden
      data-kk-timeline-counts
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: WAVE_EDGES.top,
        bottom: WAVE_EDGES.bottom,
        pointerEvents: 'none',
      }}
    >
      {lines}
    </Box>
  );
};
