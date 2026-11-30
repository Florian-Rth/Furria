import { musicSegmentsOf } from '@furria/studio/music-timeline';
import { practiceVideoOf } from '@furria/studio/practice-controls';
import { playerKeyActionsOf } from '@furria/studio/practice-key-actions';
import { useDanceEnd } from '@furria/studio/use-dance-end';
import type { Practice } from '@furria/studio/use-practice';
import { usePractice } from '@furria/studio/use-practice';
import { usePracticeResume } from '@furria/studio/use-practice-resume';
import type { PracticeVideo } from '@furria/studio/use-practice-video';
import { usePracticeVideo } from '@furria/studio/use-practice-video';
import { useScreenWakeLock } from '@furria/studio/use-screen-wake-lock';
import { useStudioKeys } from '@furria/studio/use-studio-keys';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useStudioPlayback } from '@furria/studio/use-studio-playback';
import type { KkFullscreen } from '@furria/ui/use-kk-fullscreen';
import { useKkFullscreen } from '@furria/ui/use-kk-fullscreen';
import { useAudioPeaks } from '@/features/acts/api';
import type { ActStudio } from '@/features/acts/schemas';
import { usePracticePosition } from '../api';
import type { PracticeSource } from './use-rehearsal-practice';

export interface PracticeScreen {
  studio: ActStudio;
  playback: StudioPlayback;
  practice: Practice;
  video: PracticeVideo;
  fullscreen: KkFullscreen;
}

export const usePracticeScreen = ({
  actId,
  studio,
  viewerId,
  resumeStepId,
}: PracticeSource): PracticeScreen => {
  const peaksByItem = useAudioPeaks(musicSegmentsOf(studio));
  const playback = useStudioPlayback(studio, viewerId, peaksByItem);
  const played = usePractice(playback);
  const practice = { ...played, toggle: useDanceEnd(playback, played.toggle) };
  const video = usePracticeVideo(studio, playback, (seconds) =>
    practiceVideoOf(studio.videos, playback.parts, playback.steps, seconds),
  );
  const fullscreen = useKkFullscreen();
  const savePosition = usePracticePosition(actId, viewerId);
  usePracticeResume(playback, practice.step?.stepId ?? null, resumeStepId, savePosition);
  useScreenWakeLock(true);
  useStudioKeys(playerKeyActionsOf(practice), true);

  return { studio, playback, practice, video, fullscreen };
};
