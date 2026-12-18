import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_GOLD_RING } from '../../../../pin-palette';
import { useRingShape } from '../logic/use-ring-shape';

const SHOWN =
  '[data-pin-stop="gate"][data-pin-ladder="2"] &, [data-pin-stop="gate"][data-pin-ladder="3"] &';

export const PinAutoRing: FC = () => {
  const svgRef = useRingShape();

  return (
    <Box
      component="svg"
      ref={svgRef}
      aria-hidden
      sx={(theme) => ({
        position: 'absolute',
        inset: `calc(-1 * ${theme.spacing(1)})`,
        width: `calc(100% + ${theme.spacing(2)})`,
        height: `calc(100% + ${theme.spacing(2)})`,
        overflow: 'visible',
        pointerEvents: 'none',
        display: 'none',
        [SHOWN]: { display: 'block' },
      })}
    >
      <Box
        component="rect"
        pathLength={1}
        sx={(theme) => ({
          fill: 'none',
          stroke: PIN_GOLD_RING,
          strokeWidth: theme.spacing(0.5),
          strokeLinecap: 'round',
          strokeDasharray: '1 1',
          strokeDashoffset: 'calc(1 - var(--pin-auto, 0))',
        })}
      />
    </Box>
  );
};
