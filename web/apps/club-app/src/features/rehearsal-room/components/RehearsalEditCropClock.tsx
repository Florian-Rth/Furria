import type { MixPlayer } from '@furria/studio/mix-player';
import { cutClockOf } from '@furria/studio/studio-copy';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { AT_LINE } from '../edit-copy';

interface RehearsalEditCropClockProps {
  player: MixPlayer;
}

export const RehearsalEditCropClock: FC<RehearsalEditCropClockProps> = ({ player }) => {
  const time = usePlaybackSelection(player, cutClockOf);

  return <KkRehearsalEditor.Clock label={AT_LINE} time={time} />;
};
