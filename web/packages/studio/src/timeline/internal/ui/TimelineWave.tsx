import type { KkTimelineWaveLane } from '@furria/ui/KkTimeline';
import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { MusicSegment, TimelineRange } from '../../../models/music-timeline';
import type { AudioPeaks } from '../../../models/studio-schemas';
import { stripBarCountOf } from '../../centre-scrub';
import { shareOf, stripWaveOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';
import { TimelineCentrePlayed } from './TimelineCentrePlayed';

interface TimelineWaveProps {
  segments: readonly MusicSegment[];
  peaks: ReadonlyMap<number, AudioPeaks>;
  revealSeconds?: number | null;
  lane?: KkTimelineWaveLane;
  within?: TimelineRange | null;
}

export const TimelineWave: FC<TimelineWaveProps> = ({
  segments,
  peaks,
  revealSeconds = null,
  lane = 'wave',
  within = null,
}) => {
  const { centre, length } = useTimeline();
  const { window } = centre;
  const shown =
    within === null
      ? null
      : { from: shareOf(within.start, length), to: shareOf(within.end, length) };
  const span = { from: window.start, to: window.end };
  const bars = stripWaveOf(segments, peaks, window, length, stripBarCountOf(centre.strip));
  const played = <TimelineCentrePlayed bars={bars} span={span} lane={lane} within={shown} />;

  return (
    <>
      <TimelineStrip>
        <KkTimeline.Wave
          bars={bars}
          revealSeconds={revealSeconds}
          span={span}
          lane={lane}
          within={shown}
        />
      </TimelineStrip>
      {played}
    </>
  );
};
