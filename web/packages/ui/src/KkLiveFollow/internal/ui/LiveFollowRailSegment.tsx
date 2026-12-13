import Box from '@mui/material/Box';
import type { FC } from 'react';
import type { KkLiveFollowRail } from '../live-follow-paint';
import { railSegmentOf } from '../live-follow-paint';

interface LiveFollowRailSegmentProps {
  rail: KkLiveFollowRail;
  half: 'above' | 'below';
}

export const LiveFollowRailSegment: FC<LiveFollowRailSegmentProps> = ({ rail, half }) =>
  rail === 'none' ? null : <Box component="span" aria-hidden sx={railSegmentOf(rail, half)} />;
