import type {
  KkTimelineLaneAction,
  KkTimelineLaneKind,
  KkTimelineRows,
} from '@furria/ui/KkTimeline';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import { TimelineRoot } from './internal/layout/TimelineRoot';
import { TimelineParts } from './internal/ui/TimelineParts';
import { TimelinePlayheadTag } from './internal/ui/TimelinePlayheadTag';
import { TimelineRuler } from './internal/ui/TimelineRuler';
import { TimelineStepsRow } from './internal/ui/TimelineStepsRow';
import { TimelineVideosRow } from './internal/ui/TimelineVideosRow';
import { TimelineWaveRow } from './internal/ui/TimelineWaveRow';
import type {
  TimelineLaneList,
  TimelinePartsLayer,
  TimelinePlayheadTag as TimelinePlayheadTagLayer,
  TimelineStepsLayer,
  TimelineVideosLayer,
  TimelineWaveLayer,
} from './studio-timeline-layers';
import { TIMELINE_ROW_LABELS } from './timeline-copy';
import type { TimelineDensity } from './timeline-geometry';
import { laneKeysShownOf } from './timeline-geometry';
import type { CentreScrub } from './use-centre-scrub';

const laneActionOf = (
  lane: KkTimelineLaneKind,
  list: TimelineLaneList | null,
): KkTimelineLaneAction | null =>
  list === null ? null : { lane, label: list.label, onPress: list.onOpen };

interface StudioTimelineProps {
  label: string;
  density: TimelineDensity;
  length: number;
  centre: CentreScrub;
  wave: TimelineWaveLayer;
  ruler?: boolean;
  parts: TimelinePartsLayer | null;
  steps: TimelineStepsLayer;
  videos?: TimelineVideosLayer | null;
  songList?: TimelineLaneList | null;
  videoList?: TimelineLaneList | null;
  playheadTag?: TimelinePlayheadTagLayer | null;
}

export const StudioTimeline: FC<StudioTimelineProps> = ({
  label,
  density,
  length,
  centre,
  wave,
  ruler = false,
  parts,
  steps,
  videos = null,
  songList = null,
  videoList = null,
  playheadTag = null,
}) => {
  const rows: KkTimelineRows = {
    ruler,
    parts: parts !== null,
    steps: true,
    videos: videos !== null,
  };
  const partBands = parts === null ? null : <TimelineParts parts={parts.parts} tone={parts.tone} />;
  const times = ruler ? <TimelineRuler /> : null;
  const videoRow = videos === null ? null : <TimelineVideosRow videos={videos} />;
  const tag = playheadTag === null ? null : <TimelinePlayheadTag name={playheadTag.name} />;
  const laneActions = [laneActionOf('wave', songList), laneActionOf('videos', videoList)].filter(
    (action) => action !== null,
  );
  const laneKeys = laneKeysShownOf(density) ? (
    <KkTimeline.LaneKeys rows={rows} labels={TIMELINE_ROW_LABELS} actions={laneActions} />
  ) : null;

  return (
    <TimelineRoot
      label={label}
      density={density}
      rows={rows}
      length={length}
      centre={centre}
      overlay={tag}
      keys={laneKeys}
    >
      {partBands}
      {times}
      <TimelineWaveRow wave={wave} />
      <TimelineStepsRow steps={steps} density={density} />
      {videoRow}
    </TimelineRoot>
  );
};
