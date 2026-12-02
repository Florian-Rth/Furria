import { PracticeStageLayer } from '@furria/studio/PracticeStageLayer';
import { useFollowFrame } from '@furria/studio/use-follow-frame';
import type { Practice } from '@furria/studio/use-practice';
import type { PracticeVideo } from '@furria/studio/use-practice-video';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkVideo } from '@furria/ui/KkVideo';
import type { KkFullscreen } from '@furria/ui/use-kk-fullscreen';
import type { FC } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import { usePracticePicture } from '../hooks/use-practice-picture';
import { PICTURE_LABEL } from '../practice-copy';
import { RehearsalPracticeCue } from './RehearsalPracticeCue';
import { RehearsalPracticeFullscreenKeys } from './RehearsalPracticeFullscreenKeys';

interface RehearsalPracticePictureProps {
  title: string;
  studio: ActStudio;
  playback: StudioPlayback;
  practice: Practice;
  video: PracticeVideo;
  fullscreen: KkFullscreen;
}

export const RehearsalPracticePicture: FC<RehearsalPracticePictureProps> = ({
  title,
  studio,
  playback,
  practice,
  video,
  fullscreen,
}) => {
  const picture = usePracticePicture(video.hero);
  const frame = useFollowFrame(playback);
  const poster = video.source?.poster ?? null;
  const swap = picture.plan.swappable ? (
    <KkRehearsalPractice.Swap label={picture.swapLabel} onSwap={picture.swap} />
  ) : null;

  return (
    <KkRehearsalPractice.Picture label={PICTURE_LABEL} fullscreen={fullscreen}>
      <KkRehearsalPractice.Layer place={picture.plan.video}>
        <KkVideo label={title} fit="fill">
          <KkVideo.Backdrop poster={poster} mirrored={video.mirrored} />
          <KkVideo.Picture
            label={title}
            source={video.source}
            videoRef={video.ref}
            mirrored={video.mirrored}
            focus="top"
          />
        </KkVideo>
      </KkRehearsalPractice.Layer>
      <KkRehearsalPractice.Layer place={picture.plan.stage}>
        <PracticeStageLayer
          studio={studio}
          playback={playback}
          frame={frame}
          mirrored={video.mirrored}
        />
      </KkRehearsalPractice.Layer>
      {swap}
      <KkRehearsalPractice.Corner>
        <RehearsalPracticeCue playback={playback} practice={practice} />
        <RehearsalPracticeFullscreenKeys fullscreen={fullscreen} practice={practice} />
      </KkRehearsalPractice.Corner>
    </KkRehearsalPractice.Picture>
  );
};
