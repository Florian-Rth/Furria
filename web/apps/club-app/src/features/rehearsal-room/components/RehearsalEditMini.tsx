import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { MINI_PICTURE_LABEL } from '../edit-copy';
import type { EditPicture } from '../hooks/use-edit-picture';
import { RehearsalEditStageLayer } from './RehearsalEditStageLayer';
import { RehearsalEditVideoLayer } from './RehearsalEditVideoLayer';

interface RehearsalEditMiniProps {
  picture: EditPicture;
  swappable?: boolean;
}

export const RehearsalEditMini: FC<RehearsalEditMiniProps> = ({ picture, swappable = true }) => {
  const { mini } = picture.split;

  if (mini === null) {
    return null;
  }

  const shown =
    mini === 'video' ? (
      <RehearsalEditVideoLayer picture={picture} place="main" />
    ) : (
      <RehearsalEditStageLayer place="main" />
    );
  const enlarge = swappable ? (
    <KkRehearsalEditor.Enlarge label={picture.swapLabel} onPress={picture.swap} />
  ) : null;

  return (
    <KkRehearsalEditor.Mini label={MINI_PICTURE_LABEL}>
      {shown}
      {enlarge}
    </KkRehearsalEditor.Mini>
  );
};
