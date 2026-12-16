import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import {
  PIN_DIAL_HAND_TAIL,
  PIN_DIAL_HAND_TIP,
  PIN_DIAL_RADIUS,
  PIN_DIAL_TICKS,
} from '../../../../pin-clock-dial';
import { PIN_GOLD } from '../../../../pin-palette';

interface PinClockDialProps {
  handTransform: string;
  sx?: SxProps<Theme>;
}

const VIEW_BOX = `${-PIN_DIAL_RADIUS - 4} ${-PIN_DIAL_RADIUS - 4} ${2 * PIN_DIAL_RADIUS + 8} ${2 * PIN_DIAL_RADIUS + 8}`;

const DIAL_SX = {
  display: 'block',
  overflow: 'visible',
  color: 'text.secondary',
  '& line': { stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' },
} as const;

const HAND_SX = {
  stroke: PIN_GOLD,
  strokeWidth: kkTokens.line.section,
  strokeLinecap: 'round',
} as const;

const TIP_SX = { fill: PIN_GOLD } as const;

export const PinClockDial: FC<PinClockDialProps> = ({ handTransform, sx }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];
  const handSx = { transform: handTransform };

  return (
    <Box component="svg" aria-hidden viewBox={VIEW_BOX} sx={[DIAL_SX, ...sxList]}>
      {PIN_DIAL_TICKS.map((tick) => (
        <line
          key={tick.key}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          strokeWidth={tick.strokeWidth}
          opacity={tick.opacity}
        />
      ))}
      <Box component="g" sx={handSx}>
        <Box
          component="line"
          x1={0}
          y1={PIN_DIAL_HAND_TAIL}
          x2={0}
          y2={PIN_DIAL_HAND_TIP}
          sx={HAND_SX}
        />
        <Box component="circle" cx={0} cy={PIN_DIAL_HAND_TIP} r={3} sx={TIP_SX} />
      </Box>
    </Box>
  );
};
