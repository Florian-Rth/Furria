import Box from '@mui/material/Box';
import type { FC } from 'react';
import { percentOf } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';

export interface KkTimelineTickMark {
  key: number;
  from: number;
  to: number;
}

interface KkTimelineTickProps {
  tick: KkTimelineTickMark;
  active: boolean;
}

export const KkTimelineTick: FC<KkTimelineTickProps> = ({ tick, active }) => {
  const place = { left: percentOf(tick.from), width: percentOf(tick.to - tick.from) };

  return (
    <Box
      component="span"
      data-active={active}
      style={place}
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        borderLeftWidth: kkTokens.line.section,
        borderLeftStyle: 'solid',
        borderLeftColor: 'text.secondary',
        '&[data-active="true"]': {
          borderLeftColor: 'text.primary',
          backgroundColor: 'text.primary',
          opacity: 1,
        },
      }}
    />
  );
};
