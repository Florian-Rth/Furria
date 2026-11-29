import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { CROP_PICTURE_LABEL } from '../edit-copy';
import type { SongCropTools } from '../hooks/use-song-crop';
import { RehearsalEditCropClock } from './RehearsalEditCropClock';
import { RehearsalEditCropValues } from './RehearsalEditCropValues';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

interface RehearsalEditCropPictureProps {
  tools: SongCropTools;
}

export const RehearsalEditCropPicture: FC<RehearsalEditCropPictureProps> = ({ tools }) => {
  const { playback } = useEditor();

  return (
    <KkRehearsalEditor.Picture label={CROP_PICTURE_LABEL}>
      <RehearsalEditCropValues tools={tools}>
        <RehearsalEditCropClock player={playback.player} />
      </RehearsalEditCropValues>
      <RehearsalEditOverlay />
    </KkRehearsalEditor.Picture>
  );
};
