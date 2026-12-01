import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { EDITOR_PICTURE_LABEL } from '../edit-copy';
import type { EditPicture } from '../hooks/use-edit-picture';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';
import { RehearsalEditStageLayer } from './RehearsalEditStageLayer';
import { RehearsalEditVideoLayer } from './RehearsalEditVideoLayer';

interface RehearsalEditPictureProps {
  picture: EditPicture;
}

export const RehearsalEditPicture: FC<RehearsalEditPictureProps> = ({ picture }) => {
  const { plan, split } = picture;
  const swap =
    plan.swappable && split.mini === null ? (
      <KkRehearsalPractice.Swap label={picture.swapLabel} onSwap={picture.swap} />
    ) : null;
  const video = split.video ? (
    <RehearsalEditVideoLayer picture={picture} place={plan.video} />
  ) : null;
  const stage = split.stage ? <RehearsalEditStageLayer place={plan.stage} /> : null;

  return (
    <KkRehearsalEditor.Picture label={EDITOR_PICTURE_LABEL}>
      {video}
      {stage}
      {swap}
      <RehearsalEditOverlay />
    </KkRehearsalEditor.Picture>
  );
};
