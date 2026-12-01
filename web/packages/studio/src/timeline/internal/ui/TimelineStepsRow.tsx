import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineStepsLayer } from '../../studio-timeline-layers';
import { TIMELINE_LANE } from '../../studio-timeline-layers';
import type { TimelineDensity } from '../../timeline-geometry';
import { TimelineSteps } from './TimelineSteps';
import { TimelineTicks } from './TimelineTicks';
import type { TimelineWalk } from './TimelineWalks';
import { TimelineWalks } from './TimelineWalks';
import { TimelineWalkTicks } from './TimelineWalkTicks';

const NO_WALKS: readonly TimelineWalk[] = [];

interface TimelineStepsRowProps {
  steps: TimelineStepsLayer;
  density: TimelineDensity;
}

export const TimelineStepsRow: FC<TimelineStepsRowProps> = ({ steps, density }) => {
  const { activeKey, selectedKey = null, note, walks = NO_WALKS, selectedWalkKey = null } = steps;

  if (density === 'strip') {
    return (
      <>
        <TimelineTicks steps={steps.steps} activeKey={activeKey} />
        <TimelineWalkTicks walks={walks} selectedKey={selectedWalkKey} />
        <KkTimeline.Row row="steps" lane={TIMELINE_LANE.steps} />
      </>
    );
  }

  return (
    <>
      <TimelineWalks walks={walks} selectedKey={selectedWalkKey} />
      <TimelineSteps steps={steps.steps} activeKey={activeKey} selectedKey={selectedKey} />
      <KkTimeline.Row row="steps" lane={TIMELINE_LANE.steps}>
        {note}
      </KkTimeline.Row>
    </>
  );
};
