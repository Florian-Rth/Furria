import type { MotionValue } from 'motion/react';
import { useTransform } from 'motion/react';
import { stickyOffsetOf } from './sticky-name';

export const useStickyOffset = (
  panX: MotionValue<number>,
  bandLeft: number,
  room: MotionValue<number>,
): MotionValue<number> => useTransform(() => stickyOffsetOf(panX.get(), bandLeft, room.get()));
