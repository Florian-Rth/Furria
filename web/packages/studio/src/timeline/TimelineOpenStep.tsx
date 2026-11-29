import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import { TimelineStrip } from './internal/layout/TimelineStrip';
import { useTimeline } from './internal/logic/timeline-context';
import { shareOf } from './timeline-geometry';

interface TimelineOpenStepProps {
  seconds: number;
}

export const TimelineOpenStep: FC<TimelineOpenStepProps> = ({ seconds }) => {
  const { length, centre } = useTimeline();

  if (centre === null) {
    return null;
  }

  return (
    <KkTimeline.Half side="before">
      <TimelineStrip>
        <KkTimeline.OpenStep share={shareOf(seconds, length)} />
      </TimelineStrip>
    </KkTimeline.Half>
  );
};
