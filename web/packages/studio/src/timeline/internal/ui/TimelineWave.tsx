import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { MusicSegment } from '../../../models/music-timeline';
import type { AudioPeaks } from '../../../models/studio-schemas';
import { stripBarCountOf } from '../../centre-scrub';
import { stripWaveOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';
import { TimelineCentrePlayed } from './TimelineCentrePlayed';

interface TimelineWaveProps {
  segments: readonly MusicSegment[];
  peaks: ReadonlyMap<number, AudioPeaks>;
}

export const TimelineWave: FC<TimelineWaveProps> = ({ segments, peaks }) => {
  const { centre, length } = useTimeline();
  const { window } = centre;
  const span = { from: window.start, to: window.end };
  const bars = stripWaveOf(segments, peaks, window, length, stripBarCountOf(centre.strip));
  const played = <TimelineCentrePlayed bars={bars} span={span} />;

  return (
    <>
      <TimelineStrip>
        <KkTimeline.Wave bars={bars} span={span} />
      </TimelineStrip>
      {played}
    </>
  );
};
