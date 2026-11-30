import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineStepsLayer } from '../../studio-timeline-layers';
import { TIMELINE_LANE } from '../../studio-timeline-layers';
import type { TimelineDensity } from '../../timeline-geometry';
import { TimelineSteps } from './TimelineSteps';
import { TimelineTicks } from './TimelineTicks';

interface TimelineStepsRowProps {
  steps: TimelineStepsLayer;
  density: TimelineDensity;
}

export const TimelineStepsRow: FC<TimelineStepsRowProps> = ({ steps, density }) => {
  const { activeKey, selectedKey = null, note } = steps;

  if (density === 'strip') {
    return <TimelineTicks steps={steps.steps} activeKey={activeKey} />;
  }

  return (
    <>
      <TimelineSteps steps={steps.steps} activeKey={activeKey} selectedKey={selectedKey} />
      <KkTimeline.Row row="steps" lane={TIMELINE_LANE.steps}>
        {note}
      </KkTimeline.Row>
    </>
  );
};
