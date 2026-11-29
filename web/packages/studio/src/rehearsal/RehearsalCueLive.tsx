import type { SpotPath } from '@furria/studio/choreography-motion';
import type { MixPlayer } from '@furria/studio/mix-player';
import type { CountMark, TimelineRange } from '@furria/studio/music-timeline';
import { cueTextOf } from '@furria/studio/practice-copy';
import { cueCountOf, cueOfCount } from '@furria/studio/practice-cue';
import { cueOf, ownWayAt } from '@furria/studio/practice-way';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { KkChip } from '@furria/ui/KkChip';
import type { FC } from 'react';

interface RehearsalCueLiveProps {
  player: MixPlayer;
  ownPath: SpotPath;
  marks: readonly CountMark[];
  loop: TimelineRange | null;
}

export const RehearsalCueLive: FC<RehearsalCueLiveProps> = ({ player, ownPath, marks, loop }) => {
  const count = usePlaybackSelection(player, (seconds) =>
    cueCountOf(cueOf(ownWayAt(ownPath.keyframes, marks, seconds, loop))),
  );
  const cue = cueOfCount(count);

  if (cue === null) {
    return null;
  }

  const text = cueTextOf(cue);

  return (
    <KkChip tone="gold" size="small">
      {text}
    </KkChip>
  );
};
