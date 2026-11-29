import type { MixPlayer } from '@furria/studio/mix-player';
import type { StepCounts } from '@furria/studio/practice-counts';
import { cellIndexAtSeconds, eightDotsOf, eightPlaceOf } from '@furria/studio/practice-counts';
import { countsLabelOf } from '@furria/studio/rehearsal-practice-copy';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';

interface RehearsalCountsLiveProps {
  player: MixPlayer;
  counts: StepCounts;
}

export const RehearsalCountsLive: FC<RehearsalCountsLiveProps> = ({ player, counts }) => {
  const index = usePlaybackSelection(player, (seconds) =>
    cellIndexAtSeconds(counts.cells, seconds),
  );
  const dots = eightDotsOf(counts, index);

  if (dots.count === 0) {
    return null;
  }

  const label = countsLabelOf(eightPlaceOf(counts.cells, index));

  return <KkRehearsalPractice.Counts count={dots.count} lit={dots.lit} label={label} />;
};
