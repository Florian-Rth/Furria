import type { HeroKind } from '@furria/studio/practice-controls';
import { heroOf, videoSourceOf } from '@furria/studio/practice-controls';
import type { Studio, StudioVideo } from '@furria/studio/studio-schemas';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useSlavedVideo } from '@furria/studio/use-slaved-video';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import type { KkVideoSource } from '@furria/ui/KkVideo';
import { useIsMobile } from '@furria/ui/use-is-mobile';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';

export interface PracticeVideo {
  ref: RefObject<HTMLVideoElement | null>;
  shownId: number | null;
  source: KkVideoSource | null;
  hero: HeroKind;
  mirrored: boolean;
  toggleMirror: () => void;
}

export type VideoAt = (seconds: number) => StudioVideo | null;

export const usePracticeVideo = (
  studio: Studio,
  playback: StudioPlayback,
  videoAt: VideoAt,
): PracticeVideo => {
  const { player } = playback;
  const ref = useRef<HTMLVideoElement>(null);
  const compact = useIsMobile();
  const [mirrored, setMirrored] = useState(false);
  const videoId = usePlaybackSelection(player, (seconds) => videoAt(seconds)?.videoId ?? null);
  const video = studio.videos.find((candidate) => candidate.videoId === videoId) ?? null;
  const [shownId, setShownId] = useState(videoId);

  if (videoId !== null && videoId !== shownId) {
    setShownId(videoId);
  }

  const shown = studio.videos.find((candidate) => candidate.videoId === shownId) ?? null;

  useSlavedVideo(player, video, ref);

  return {
    ref,
    shownId: shown?.videoId ?? null,
    source: shown === null ? null : videoSourceOf(shown, compact),
    hero: heroOf(video),
    mirrored,
    toggleMirror: () => {
      setMirrored((flipped) => !flipped);
    },
  };
};
