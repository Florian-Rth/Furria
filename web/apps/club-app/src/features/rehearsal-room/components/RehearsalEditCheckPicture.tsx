import type { StudioVideo } from '@furria/studio/studio-schemas';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkVideo } from '@furria/ui/KkVideo';
import type { FC } from 'react';
import { VIDEO_CHECK_PICTURE_LABEL } from '../edit-copy';
import { useCheckPicture } from '../hooks/use-check-picture';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

interface RehearsalEditCheckPictureProps {
  video: StudioVideo;
  title: string;
  sound: boolean;
}

export const RehearsalEditCheckPicture: FC<RehearsalEditCheckPictureProps> = ({
  video,
  title,
  sound,
}) => {
  const picture = useCheckPicture(video);
  const poster = picture.source?.poster ?? null;

  return (
    <KkRehearsalEditor.Picture label={VIDEO_CHECK_PICTURE_LABEL}>
      <KkRehearsalPractice.Layer place="main">
        <KkVideo label={title} fit="fill">
          <KkVideo.Backdrop poster={poster} mirrored={false} />
          <KkVideo.Picture
            label={title}
            source={picture.source}
            videoRef={picture.ref}
            mirrored={false}
            focus="top"
            sound={sound}
          />
        </KkVideo>
      </KkRehearsalPractice.Layer>
      <RehearsalEditOverlay />
    </KkRehearsalEditor.Picture>
  );
};
