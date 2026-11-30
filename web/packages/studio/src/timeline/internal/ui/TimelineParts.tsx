import type { KkGroupTone } from '@furria/ui/group-tone';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineRange } from '../../../models/music-timeline';
import { spanSharesOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';

export interface TimelinePart {
  key: number;
  label: string;
  range: TimelineRange | null;
  shade: number;
  current: boolean;
}

interface TimelinePartsProps {
  parts: readonly TimelinePart[];
  tone: KkGroupTone | null;
}

export const TimelineParts: FC<TimelinePartsProps> = ({ parts, tone }) => {
  const { length, centre } = useTimeline();
  const bands = spanSharesOf(parts, length);
  const pan = { x: centre.x, width: centre.contentWidth };

  return (
    <TimelineStrip>
      <KkTimeline.Parts tone={tone} parts={bands} pan={pan} />
    </TimelineStrip>
  );
};
