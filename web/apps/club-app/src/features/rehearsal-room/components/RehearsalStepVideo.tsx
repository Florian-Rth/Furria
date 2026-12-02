import type { RehearsalVideo } from '@furria/studio/rehearsal-model';
import { KkVideo } from '@furria/ui/KkVideo';
import type { FC } from 'react';

interface RehearsalStepVideoProps {
  video: RehearsalVideo;
  title: string;
}

export const RehearsalStepVideo: FC<RehearsalStepVideoProps> = ({ video, title }) => {
  const label = video.name ?? title;

  return (
    <KkVideo label={label} fit="fill">
      <KkVideo.Backdrop poster={video.poster} mirrored={false} />
      <KkVideo.Clip
        label={label}
        source={video.source}
        poster={video.poster}
        fromSeconds={video.fromSeconds}
        toSeconds={video.toSeconds}
        mirrored={false}
      />
    </KkVideo>
  );
};
