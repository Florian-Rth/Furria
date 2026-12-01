import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import { TimelineStrip } from './internal/layout/TimelineStrip';
import { useTimeline } from './internal/logic/timeline-context';
import { shareOf } from './timeline-geometry';

interface TimelineFlashProps {
  seconds: number;
}

export const TimelineFlash: FC<TimelineFlashProps> = ({ seconds }) => {
  const { length } = useTimeline();

  return (
    <TimelineStrip>
      <KkTimeline.Flash share={shareOf(seconds, length)} />
    </TimelineStrip>
  );
};
