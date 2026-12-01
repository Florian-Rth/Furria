import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { CountMark } from '../../../models/music-timeline';
import { countTicksOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';

interface TimelineCountsProps {
  marks: readonly CountMark[];
}

export const TimelineCounts: FC<TimelineCountsProps> = ({ marks }) => {
  const { length, centre } = useTimeline();
  const ticks = countTicksOf(marks, length, centre.pxPerSecond);

  return (
    <TimelineStrip>
      <KkTimeline.Counts ticks={ticks} />
    </TimelineStrip>
  );
};
