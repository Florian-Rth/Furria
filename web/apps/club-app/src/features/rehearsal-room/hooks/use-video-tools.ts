import type { StudioVideo } from '@furria/studio/studio-schemas';
import { canPreferOf } from '@furria/studio/studio-videos';
import type { KkRehearsalEditorEmphasis } from '@furria/ui/KkRehearsalEditor';
import { useEditor } from '../edit-context';
import { VIDEO_NO_STEP, videoStepsTextOf, videoTitleOf } from '../edit-copy';
import { coveredStepNumbersOf, isCheckableVideo, lineStepsOf, stepRangesOf } from '../edit-view';
import { useVideoRemoval } from './use-video-removal';

export interface VideoTools {
  title: string;
  stepsText: string;
  unsure: boolean;
  checkLocked: boolean;
  checkEmphasis: KkRehearsalEditorEmphasis;
  preferLocked: boolean;
  busy: boolean;
  check: () => void;
  prefer: () => void;
  remove: () => void;
}

export const useVideoTools = (video: StudioVideo, onUnselect: () => void): VideoTools => {
  const { studio, videoWrites, undo, routes, practice } = useEditor();
  const removal = useVideoRemoval();
  const steps = lineStepsOf(studio.steps);
  const { prefer } = videoWrites;

  return {
    title: videoTitleOf(video.name, video.filmedAt),
    stepsText: videoStepsTextOf(coveredStepNumbersOf(video, steps)) ?? VIDEO_NO_STEP,
    unsure: video.needsCheck,
    checkLocked: removal.busy || !isCheckableVideo(video),
    checkEmphasis: video.needsCheck ? 'main' : 'plain',
    preferLocked:
      removal.busy || prefer.isPending || !canPreferOf(video, studio.videos, stepRangesOf(steps)),
    busy: removal.busy,
    check: () => {
      if (video.startSeconds !== null) {
        practice.seekTo(Math.max(0, video.startSeconds));
      }
      routes.openCheck(video.videoId);
    },
    prefer: () => {
      undo.clear();
      prefer.mutate(video.videoId);
    },
    remove: () => {
      removal.remove(video, onUnselect);
    },
  };
};
