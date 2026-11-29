import type { Practice } from '@furria/studio/use-practice';
import { KkVideo } from '@furria/ui/KkVideo';
import type { KkFullscreen } from '@furria/ui/use-kk-fullscreen';
import type { FC } from 'react';
import { FULLSCREEN_EXIT_LABEL, FULLSCREEN_LABEL } from '../practice-copy';

interface RehearsalPracticeFullscreenKeysProps {
  fullscreen: KkFullscreen;
  practice: Practice;
}

export const RehearsalPracticeFullscreenKeys: FC<RehearsalPracticeFullscreenKeysProps> = ({
  fullscreen,
  practice,
}) => {
  if (!fullscreen.active) {
    return null;
  }

  return (
    <>
      <KkVideo.Play
        playing={practice.playing}
        label={practice.playLabel}
        onToggle={practice.toggle}
      />
      <KkVideo.Fullscreen
        fullscreen={fullscreen}
        enterLabel={FULLSCREEN_LABEL}
        exitLabel={FULLSCREEN_EXIT_LABEL}
      />
    </>
  );
};
