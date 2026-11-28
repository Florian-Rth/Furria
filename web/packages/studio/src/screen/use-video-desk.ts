import { stepRangeOf } from '@furria/studio/music-timeline';
import { videoNameOf } from '@furria/studio/studio-copy';
import type { StudioStep, StudioVideo, VideoAlignment } from '@furria/studio/studio-schemas';
import type { StudioScreen } from '@furria/studio/studio-screen';
import {
  clampedVideoStartOf,
  videoForStepOf,
  videoNumberOf,
  videosForStepOf,
} from '@furria/studio/studio-videos';
import type { ActStudioTakes } from '@furria/studio/use-act-studio-takes';
import { useState } from 'react';

export interface VideoDesk {
  title: string;
  name: string;
  rename: (name: string) => void;
  commitName: () => void;
  aligning: boolean;
  alignLocked: boolean;
  align: () => void;
  startHere: () => void;
  startLocked: boolean;
  preferLocked: boolean;
  prefer: () => void;
  removing: boolean;
  remove: () => void;
}

interface Draft {
  videoId: number;
  name: string;
}

const canGoOnTop = (
  video: StudioVideo,
  videos: readonly StudioVideo[],
  steps: readonly StudioStep[],
): boolean => {
  const covered = steps
    .map(stepRangeOf)
    .filter((range) => range !== null)
    .filter((range) => videosForStepOf([video], range).length > 0);

  return covered.some((range) => videoForStepOf(videos, range)?.videoId !== video.videoId);
};

export const useVideoDesk = (screen: StudioScreen, takes: ActStudioTakes): VideoDesk | null => {
  const { videos, playback, studio } = screen;
  const work = screen.document;
  const { player, steps, length } = playback;
  const video = takes.selected;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);
  if (removingId !== null && (!takes.deskOpen || video?.videoId !== removingId)) {
    setRemovingId(null);
  }

  if (video === null) {
    return null;
  }

  const videoLength = video.state === 'ready' ? video.durationSeconds : null;
  const aligning = videos.aligning(video.videoId);

  return {
    title: videoNameOf(video.name, videoNumberOf(studio.videos, video.videoId)),
    name: draft?.videoId === video.videoId ? draft.name : (video.name ?? ''),
    rename: (value) => {
      setDraft({ videoId: video.videoId, name: value });
    },
    commitName: () => {
      if (draft === null || draft.videoId !== video.videoId) {
        return;
      }
      const name = draft.name.trim() === '' ? null : draft.name.trim();
      setDraft(null);
      work.change({ kind: 'videoName', videoId: video.videoId, name });
    },
    aligning,
    alignLocked: video.state !== 'ready' || aligning,
    align: () => {
      const aligned = ({ startSeconds }: VideoAlignment): void => {
        work.change({ kind: 'videoStart', videoId: video.videoId, startSeconds });
      };
      void videos.align(video.videoId).then(aligned, () => undefined);
    },
    startHere: () => {
      if (videoLength === null) {
        return;
      }
      work.change({
        kind: 'videoStart',
        videoId: video.videoId,
        startSeconds: clampedVideoStartOf(player.position(), videoLength, length),
      });
    },
    startLocked: videoLength === null || length <= 0,
    preferLocked: !canGoOnTop(video, studio.videos, steps),
    prefer: () => {
      videos.prefer(video.videoId);
    },
    removing: removingId === video.videoId,
    remove: () => {
      if (removingId !== video.videoId) {
        setRemovingId(video.videoId);
        return;
      }
      setRemovingId(null);
      takes.closeDesk();
      videos.remove(video.videoId);
    },
  };
};
