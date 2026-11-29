import type { SongCrop } from '@furria/studio/song-crop';
import type { FC } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import { useEditor } from '../edit-context';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useSongCrop } from '../hooks/use-song-crop';
import { RehearsalEditCropPicture } from './RehearsalEditCropPicture';
import { RehearsalEditCropTools } from './RehearsalEditCropTools';
import { RehearsalEditCropValues } from './RehearsalEditCropValues';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';

interface RehearsalEditCropProps {
  crop: SongCrop<ActStudio>;
  onLeave: () => void;
}

export const RehearsalEditCrop: FC<RehearsalEditCropProps> = ({ crop, onLeave }) => {
  const screen = useEditor();
  const tools = useSongCrop(screen, crop, onLeave);
  const picture = useEditPicture(null);
  const shown = screen.wide ? (
    <RehearsalEditPicture picture={picture} />
  ) : (
    <RehearsalEditCropPicture tools={tools} />
  );
  const values = screen.wide ? <RehearsalEditCropValues tools={tools} /> : null;

  return (
    <RehearsalEditFrame
      picture={shown}
      mini={<RehearsalEditMini picture={picture} />}
      strip={<RehearsalEditStrip songs={null} cutAway={tools.cutAway} songList={null} />}
      tools={<RehearsalEditCropTools tools={tools} values={values} onCancel={onLeave} />}
    />
  );
};
