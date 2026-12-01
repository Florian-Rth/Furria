import type { FC } from 'react';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useSongBeat } from '../hooks/use-song-beat';
import { RehearsalEditBackToLine } from './RehearsalEditBackToLine';
import { RehearsalEditBeatTools } from './RehearsalEditBeatTools';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';

interface RehearsalEditBeatProps {
  songId: number;
  onLeave: () => void;
}

export const RehearsalEditBeat: FC<RehearsalEditBeatProps> = ({ songId, onLeave }) => {
  const beat = useSongBeat(songId, onLeave);
  const picture = useEditPicture(null);

  if (beat === null) {
    return <RehearsalEditBackToLine />;
  }

  return (
    <RehearsalEditFrame
      picture={<RehearsalEditPicture picture={picture} />}
      mini={<RehearsalEditMini picture={picture} />}
      strip={<RehearsalEditStrip />}
      tools={<RehearsalEditBeatTools beat={beat} />}
    />
  );
};
