import type { StudioVideo } from '@furria/studio/studio-schemas';
import { useEditor } from '../edit-context';
import { VIDEO_DELETED, videoTitleOf } from '../edit-copy';

export interface VideoRemoval {
  busy: boolean;
  remove: (video: StudioVideo, onRemoved?: () => void) => void;
}

export const useVideoRemoval = (): VideoRemoval => {
  const { videoWrites, undo } = useEditor();
  const { remove, restore } = videoWrites;

  return {
    busy: remove.isPending,
    remove: (video, onRemoved) => {
      void remove.mutateAsync(video.videoId).then(
        ({ removalId }) => {
          onRemoved?.();
          undo.offer({
            text: VIDEO_DELETED,
            fact: videoTitleOf(video.name, video.filmedAt),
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
