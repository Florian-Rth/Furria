import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import { spanSharesOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';
import type { TimelineWalk } from './TimelineWalks';

interface TimelineWalkTicksProps {
  walks: readonly TimelineWalk[];
  selectedKey: string | null;
}

export const TimelineWalkTicks: FC<TimelineWalkTicksProps> = ({ walks, selectedKey }) => {
  const { length } = useTimeline();
  const marks = spanSharesOf(walks, length);

  return (
    <TimelineStrip>
      <KkTimeline.WalkTicks walks={marks} selectedKey={selectedKey} />
    </TimelineStrip>
  );
};
