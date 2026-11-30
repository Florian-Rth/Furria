import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineRange } from '../../../models/music-timeline';
import { spanSharesOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';

export interface TimelineWalk {
  key: string;
  stepId: number | null;
  range: TimelineRange;
}

interface TimelineWalksProps {
  walks: readonly TimelineWalk[];
  selectedKey: string | null;
}

export const TimelineWalks: FC<TimelineWalksProps> = ({ walks, selectedKey }) => {
  const { length } = useTimeline();
  const bands = spanSharesOf(walks, length);

  return (
    <TimelineStrip>
      <KkTimeline.Walks walks={bands} selectedKey={selectedKey} />
    </TimelineStrip>
  );
};
