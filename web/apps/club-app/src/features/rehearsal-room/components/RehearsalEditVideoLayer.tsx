import type { KkRehearsalPracticeLayerPlace } from '@furria/ui/KkRehearsalPractice';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkVideo } from '@furria/ui/KkVideo';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import type { EditPicture } from '../hooks/use-edit-picture';

interface RehearsalEditVideoLayerProps {
  picture: EditPicture;
  place: KkRehearsalPracticeLayerPlace;
}

export const RehearsalEditVideoLayer: FC<RehearsalEditVideoLayerProps> = ({ picture, place }) => {
  const { title, video } = useEditor();

  return (
    <KkRehearsalPractice.Layer place={place}>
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
  );
};
