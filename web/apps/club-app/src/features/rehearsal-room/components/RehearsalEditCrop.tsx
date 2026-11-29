import type { SongCrop } from '@furria/studio/song-crop';
import type { FC } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import { useEditor } from '../edit-context';
import { useSongCrop } from '../hooks/use-song-crop';
import { RehearsalEditCropPicture } from './RehearsalEditCropPicture';
import { RehearsalEditCropTools } from './RehearsalEditCropTools';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditCropProps {
  crop: SongCrop<ActStudio>;
  onLeave: () => void;
}

export const RehearsalEditCrop: FC<RehearsalEditCropProps> = ({ crop, onLeave }) => {
  const screen = useEditor();
  const tools = useSongCrop(screen, crop, onLeave);

  return (
    <>
      <RehearsalEditCropPicture tools={tools} />
      <RehearsalEditStrip songs={null} cutAway={tools.cutAway} songList={null} />
      <RehearsalPracticeDock practice={screen.practice} />
      <RehearsalEditCropTools tools={tools} onCancel={onLeave} />
    </>
  );
};
