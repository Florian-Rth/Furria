import type { KkTimelineLaneKind, KkTimelineRows } from '@furria/ui/KkTimeline';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { KkSx } from '@furria/ui/kk-sx';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import type { TimelineDensity } from '../../timeline-geometry';
import type { CentreScrub } from '../../use-centre-scrub';
import type { TimelineState } from '../logic/timeline-context';
import { TimelineContext } from '../logic/timeline-context';

interface TimelineRootProps extends PropsWithChildren {
  label: string;
  density: TimelineDensity;
  rows: KkTimelineRows;
  length: number;
  keys?: ReactNode;
  overlay?: ReactNode;
  focus?: KkTimelineLaneKind | null;
  centre: CentreScrub;
  sx?: KkSx;
}

export const TimelineRoot: FC<TimelineRootProps> = ({
  label,
  density,
  rows,
  length,
  centre,
  keys = null,
  overlay = null,
  focus = null,
  sx,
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
        work={work}
        keys={keys}
        overlay={overlay}
        focus={focus}
        sx={sx}
      >
        {children}
      </KkTimeline>
    </TimelineContext>
  );
};
