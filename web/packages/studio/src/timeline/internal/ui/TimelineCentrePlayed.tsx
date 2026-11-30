import type { KkTimelineSpan } from '@furria/ui/KkTimeline';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import { TimelineStrip } from '../layout/TimelineStrip';

interface TimelineCentrePlayedProps {
  bars: readonly number[];
  span: KkTimelineSpan;
}

export const TimelineCentrePlayed: FC<TimelineCentrePlayedProps> = ({ bars, span }) => (
  <KkTimeline.Half side="before">
    <TimelineStrip>
      <KkTimeline.Played bars={bars} span={span} />
    </TimelineStrip>
  </KkTimeline.Half>
);
