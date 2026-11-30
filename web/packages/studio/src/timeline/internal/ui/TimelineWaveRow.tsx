import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineWaveLayer } from '../../studio-timeline-layers';
import { TIMELINE_LANE } from '../../studio-timeline-layers';
import { TimelineCounts } from './TimelineCounts';
import { TimelineCuts } from './TimelineCuts';
import { TimelineRegions } from './TimelineRegions';
import { TimelineTrim } from './TimelineTrim';
import { TimelineWave } from './TimelineWave';

interface TimelineWaveRowProps {
  wave: TimelineWaveLayer;
}

export const TimelineWaveRow: FC<TimelineWaveRowProps> = ({ wave }) => {
  const { segments, peaks, counts, regions, cutAway } = wave;
  const countLines = counts === undefined ? null : <TimelineCounts marks={counts} />;
  const cutLines = wave.cuts === true ? <TimelineCuts segments={segments} /> : null;
  const songs = regions === undefined ? null : <TimelineRegions regions={regions} />;
  const cut = cutAway?.map((range) => (
    <TimelineTrim key={`${range.start}-${range.end}`} range={range} />
  ));

  return (
    <>
      <KkTimeline.Row row="wave" lane={TIMELINE_LANE.wave}>
        {songs}
      </KkTimeline.Row>
      {countLines}
      <TimelineWave segments={segments} peaks={peaks} />
      {cutLines}
      {cut}
    </>
  );
};
