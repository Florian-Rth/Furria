import { PracticeStageLayer } from '@furria/studio/PracticeStageLayer';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkVideo } from '@furria/ui/KkVideo';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { EDITOR_PICTURE_LABEL } from '../edit-copy';
import { useEditPicture } from '../hooks/use-edit-picture';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

interface RehearsalEditPictureProps {
  chosen?: StudioVideo | null;
}

export const RehearsalEditPicture: FC<RehearsalEditPictureProps> = ({ chosen = null }) => {
  const { title, studio, playback, video } = useEditor();
  const picture = useEditPicture(chosen);
  const swap = picture.plan.swappable ? (
    <KkRehearsalPractice.Swap label={picture.swapLabel} onSwap={picture.swap} />
  ) : null;

  return (
    <KkRehearsalEditor.Picture label={EDITOR_PICTURE_LABEL}>
      <KkRehearsalPractice.Layer place={picture.plan.video}>
        <KkVideo label={title} fit="fill">
          <KkVideo.Picture
            label={title}
            source={picture.source}
            videoRef={picture.ref}
            mirrored={video.mirrored}
            focus="top"
          />
        </KkVideo>
      </KkRehearsalPractice.Layer>
      <KkRehearsalPractice.Layer place={picture.plan.stage}>
        <PracticeStageLayer studio={studio} playback={playback} />
      </KkRehearsalPractice.Layer>
      {swap}
      <RehearsalEditOverlay />
    </KkRehearsalEditor.Picture>
  );
};
