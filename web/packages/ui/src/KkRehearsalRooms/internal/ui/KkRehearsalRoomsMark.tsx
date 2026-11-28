import Box from '@mui/material/Box';
import type { CSSObject } from '@mui/material/styles';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

export type RoomMarkSize = 'large' | 'small';

interface MarkDot {
  key: string;
  left: string;
  top: string;
}

const DOTS: readonly MarkDot[] = [
  { key: 'far-left', left: '22%', top: '30%' },
  { key: 'left', left: '36%', top: '48%' },
  { key: 'centre', left: '50%', top: '66%' },
  { key: 'right', left: '64%', top: '48%' },
  { key: 'far-right', left: '78%', top: '30%' },
];
const OWN_DOT = 'centre';
const EXTENTS: Record<RoomMarkSize, { side: number; radius: number }> = {
  large: { side: 44, radius: 12 },
  small: { side: 36, radius: 10 },
};
const DOT_SIDE = 6;
const OWN_DOT_SIDE = 8;

const dotPaint = (dot: MarkDot, own: boolean, vacant: boolean): CSSObject => {
  const side = own ? OWN_DOT_SIDE : DOT_SIDE;
  const plainInk = vacant ? 'divider' : 'text.secondary';

  return {
    position: 'absolute',
    left: dot.left,
    top: dot.top,
    width: side,
    height: side,
    borderRadius: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: own ? 'warning.main' : plainInk,
    boxShadow: own ? '0 0 0 1.5px var(--mui-palette-background-default)' : 'none',
  };
};

interface KkRehearsalRoomsMarkProps {
  size: RoomMarkSize;
  holdsSpot?: boolean;
  vacant?: boolean;
}

export const KkRehearsalRoomsMark: FC<KkRehearsalRoomsMarkProps> = ({
  size,
  holdsSpot = false,
  vacant = false,
}) => {
  const extent = EXTENTS[size];
  const dots = DOTS.map((dot) => (
    <Box
      key={dot.key}
      component="span"
      sx={dotPaint(dot, holdsSpot && dot.key === OWN_DOT, vacant)}
    />
  ));

  return (
    <Box
      component="span"
      aria-hidden
      sx={{
        position: 'relative',
        flexShrink: 0,
        width: extent.side,
        height: extent.side,
        boxSizing: 'border-box',
        borderRadius: `${extent.radius}px`,
        backgroundColor: 'background.default',
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        borderColor: 'divider',
        borderBottomWidth: kkTokens.line.section,
        borderBottomColor: 'text.disabled',
      }}
    >
      {dots}
    </Box>
  );
};
