import type { StudioVideo } from '@furria/studio/studio-schemas';
import { canPreferOf } from '@furria/studio/studio-videos';
import type { KkRehearsalEditorEmphasis } from '@furria/ui/KkRehearsalEditor';
import { useEditor } from '../edit-context';
import { VIDEO_DELETED, VIDEO_NO_STEP, videoStepsTextOf, videoTitleOf } from '../edit-copy';
import { coveredStepNumbersOf, isCheckableVideo, lineStepsOf, stepRangesOf } from '../edit-view';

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
  const steps = lineStepsOf(studio.steps);
  const title = videoTitleOf(video.name, video.filmedAt);
  const { prefer, remove, restore } = videoWrites;

  return {
    title,
    stepsText: videoStepsTextOf(coveredStepNumbersOf(video, steps)) ?? VIDEO_NO_STEP,
    unsure: video.needsCheck,
    checkLocked: remove.isPending || !isCheckableVideo(video),
    checkEmphasis: video.needsCheck ? 'main' : 'plain',
    preferLocked:
      remove.isPending ||
      prefer.isPending ||
      !canPreferOf(video, studio.videos, stepRangesOf(steps)),
    busy: remove.isPending,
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
      void remove.mutateAsync(video.videoId).then(
        ({ removalId }) => {
          onUnselect();
          undo.offer({
            text: VIDEO_DELETED,
            fact: title,
            run: async () => {
              await restore.mutateAsync(removalId);
            },
          });
        },
        () => undefined,
      );
    },
  };
};
