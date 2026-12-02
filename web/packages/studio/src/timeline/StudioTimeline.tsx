import type {
  KkTimelineLaneAction,
  KkTimelineLaneKind,
  KkTimelineRows,
} from '@furria/ui/KkTimeline';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import { stackedBlocksOf } from './block-rows';
import { TimelineRoot } from './internal/layout/TimelineRoot';
import { TimelinePlayheadTag } from './internal/ui/TimelinePlayheadTag';
import { TimelineRuler } from './internal/ui/TimelineRuler';
import { TimelineStepsRow } from './internal/ui/TimelineStepsRow';
import { TimelineVideosRow } from './internal/ui/TimelineVideosRow';
import { TimelineWaveRow } from './internal/ui/TimelineWaveRow';
import type {
  TimelineLaneList,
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

const IGNORE = (): void => undefined;

interface StudioTimelineProps {
  label: string;
  density: TimelineDensity;
  length: number;
  centre: CentreScrub;
  wave: TimelineWaveLayer;
  ruler?: boolean;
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
  steps,
  videos = null,
  songList = null,
  videoList = null,
  playheadTag = null,
}) => {
  const rows: KkTimelineRows = {
    ruler,
    steps: true,
    videos: videos !== null,
  };
  const times = ruler ? <TimelineRuler /> : null;
  const showAllVideos = videoList?.onOpen ?? IGNORE;
  const videoRow =
    videos === null ? null : <TimelineVideosRow videos={videos} onShowAll={showAllVideos} />;
  const videoRows = videos === null ? 1 : stackedBlocksOf(videos.blocks).rows;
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
      videoRows={videoRows}
      length={length}
      centre={centre}
      overlay={tag}
      keys={laneKeys}
    >
      {times}
      <TimelineWaveRow wave={wave} />
      <TimelineStepsRow steps={steps} density={density} />
      {videoRow}
    </TimelineRoot>
  );
};
