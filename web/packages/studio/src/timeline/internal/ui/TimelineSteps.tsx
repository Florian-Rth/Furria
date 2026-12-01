import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineRange } from '../../../models/music-timeline';
import { spanSharesOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';

export interface TimelineStep {
  key: number;
  number: number;
  name: string;
  range: TimelineRange | null;
  movement: boolean;
  video: boolean;
  checkStart?: boolean;
  checkEnd?: boolean;
}

interface TimelineStepsProps {
  steps: readonly TimelineStep[];
  activeKey: number | null;
  selectedKey: number | null;
}

export const TimelineSteps: FC<TimelineStepsProps> = ({ steps, activeKey, selectedKey }) => {
  const { length, centre } = useTimeline();
  const pan = { x: centre.x, width: centre.contentWidth };
  const blocks = spanSharesOf(steps, length);

  return (
    <TimelineStrip>
      <KkTimeline.Steps blocks={blocks} activeKey={activeKey} selectedKey={selectedKey} pan={pan} />
    </TimelineStrip>
  );
};
