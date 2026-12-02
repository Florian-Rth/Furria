import type { KkTimelineRows } from '@furria/ui/KkTimeline';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import type { TimelineDensity } from '../../timeline-geometry';
import type { CentreScrub } from '../../use-centre-scrub';
import type { TimelineState } from '../logic/timeline-context';
import { TimelineContext } from '../logic/timeline-context';

interface TimelineRootProps extends PropsWithChildren {
  label: string;
  density: TimelineDensity;
  rows: KkTimelineRows;
  videoRows: number;
  length: number;
  keys: ReactNode;
  overlay: ReactNode;
  centre: CentreScrub;
}

export const TimelineRoot: FC<TimelineRootProps> = ({
  label,
  density,
  rows,
  videoRows,
  length,
  centre,
  keys,
  overlay,
  children,
}) => {
  const state: TimelineState = { length, centre };
  const work = { areaRef: centre.areaRef, handlers: centre.handlers };

  return (
    <TimelineContext value={state}>
      <KkTimeline
        label={label}
        density={density}
        rows={rows}
        videoRows={videoRows}
        work={work}
        keys={keys}
        overlay={overlay}
      >
        {children}
      </KkTimeline>
    </TimelineContext>
  );
};
