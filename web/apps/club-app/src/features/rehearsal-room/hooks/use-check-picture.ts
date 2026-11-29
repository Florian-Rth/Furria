import { videoSourceOf } from '@furria/studio/practice-controls';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import { useSlavedVideo } from '@furria/studio/use-slaved-video';
import type { KkVideoSource } from '@furria/ui/KkVideo';
import { useIsMobile } from '@furria/ui/use-is-mobile';
import type { RefObject } from 'react';
import { useRef } from 'react';
import { useEditor } from '../edit-context';

export interface CheckPicture {
  ref: RefObject<HTMLVideoElement | null>;
  source: KkVideoSource;
}

export const useCheckPicture = (video: StudioVideo): CheckPicture => {
  const { playback } = useEditor();
  const ref = useRef<HTMLVideoElement>(null);
  const compact = useIsMobile();
  useSlavedVideo(playback.player, video, ref);

  return { ref, source: videoSourceOf(video, compact) };
};
