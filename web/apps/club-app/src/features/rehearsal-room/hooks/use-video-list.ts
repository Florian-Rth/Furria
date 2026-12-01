import type { StudioVideo } from '@furria/studio/studio-schemas';
import type {
  KkRehearsalEditorTone,
  KkRehearsalEditorVideoKey,
} from '@furria/ui/KkRehearsalEditor';
import { useEditor } from '../edit-context';
import {
  placedVideoMetaOf,
  VIDEO_CHECK,
  VIDEO_DELETE,
  VIDEO_PLACE_TEXT,
  videoCheckLabelOf,
  videoDeleteLabelOf,
  videoShowLabelOf,
  videoStepsTextOf,
  videoTitleOf,
} from '../edit-copy';
import type { UploadsChip, VideoPlaceState } from '../edit-view';
import {
  coveredStepNumbersOf,
  isCheckableVideo,
  lineStepsOf,
  uploadsChipOf,
  videoListOrderOf,
  videoPlaceStateOf,
} from '../edit-view';
import { useVideoRemoval } from './use-video-removal';

export interface VideoListRow {
  key: number;
  title: string;
  meta: string;
  tone: KkRehearsalEditorTone;
  show: KkRehearsalEditorVideoKey | null;
  check: KkRehearsalEditorVideoKey | null;
  remove: KkRehearsalEditorVideoKey | null;
}

export interface VideoList {
  rows: readonly VideoListRow[];
  uploads: UploadsChip | null;
  busy: boolean;
  add: () => void;
}

const QUIET_PLACE_STATES: ReadonlySet<VideoPlaceState> = new Set(['processing', 'aligning']);

export const useVideoList = (onShow: (videoId: number) => void): VideoList => {
  const { full, videoWrites, uploads, routes, practice } = useEditor();
  const removal = useVideoRemoval();
  const steps = lineStepsOf(full.steps);
  const hasMusic = full.songs.length > 0;
  const { align } = videoWrites;
  const aligningOf = (video: StudioVideo): boolean =>
    align.isPending && align.variables === video.videoId;

  const rowOf = (video: StudioVideo): VideoListRow => {
    const title = videoTitleOf(video.name, video.filmedAt);
    const place = videoPlaceStateOf(video, hasMusic, aligningOf(video));
    if (place === 'placed') {
      return {
        key: video.videoId,
        title,
        meta: placedVideoMetaOf(
          videoStepsTextOf(coveredStepNumbersOf(video, steps)),
          video.needsCheck,
        ),
        tone: video.needsCheck ? 'gold' : 'quiet',
        show: {
          text: title,
          label: videoShowLabelOf(title),
          onPress: () => {
            onShow(video.videoId);
            practice.seekTo(Math.max(0, video.startSeconds ?? 0));
            routes.close();
          },
        },
        check: null,
        remove: null,
      };
    }

    return {
      key: video.videoId,
      title,
      meta: VIDEO_PLACE_TEXT[place],
      tone: QUIET_PLACE_STATES.has(place) ? 'quiet' : 'gold',
      show: null,
      check:
        hasMusic && isCheckableVideo(video)
          ? {
              text: VIDEO_CHECK,
              label: videoCheckLabelOf(title),
              onPress: () => {
                routes.openCheck(video.videoId);
              },
            }
          : null,
      remove: {
        text: VIDEO_DELETE,
        label: videoDeleteLabelOf(title),
        onPress: () => {
          removal.remove(video);
        },
      },
    };
  };

  return {
    rows: videoListOrderOf(full.videos).map(rowOf),
    uploads: uploadsChipOf(uploads.rows),
    busy: removal.busy,
    add: uploads.open,
  };
};
