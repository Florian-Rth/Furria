import { videoSourceOf } from '@furria/studio/practice-controls';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import { useSlavedVideo } from '@furria/studio/use-slaved-video';
import { isPlayableVideo } from '@furria/studio/video-sync';
import type { KkVideoSource } from '@furria/ui/KkVideo';
import { useIsMobile } from '@furria/ui/use-is-mobile';
import type { RefObject } from 'react';
import { useRef } from 'react';
import { useEditor } from '../edit-context';
import type { SplitPicture } from '../practice-picture';
import { splitPictureOf } from '../practice-picture';
import type { PracticePicture } from './use-practice-picture';
import { usePracticePicture } from './use-practice-picture';

export interface EditPicture extends PracticePicture {
  ref: RefObject<HTMLVideoElement | null>;
  source: KkVideoSource | null;
  split: SplitPicture;
}

export const useEditPicture = (chosen: StudioVideo | null): EditPicture => {
  const { video, playback, wide } = useEditor();
  const ref = useRef<HTMLVideoElement>(null);
  const compact = useIsMobile();
  const followed = chosen !== null && isPlayableVideo(chosen) ? chosen : null;
  useSlavedVideo(playback.player, followed, ref);
  const picture = usePracticePicture(followed === null ? video.hero : 'video', wide);
  const split = splitPictureOf(picture.plan, wide);

  return followed === null
    ? { ...picture, ref: video.ref, source: video.source, split }
    : { ...picture, ref, source: videoSourceOf(followed, compact), split };
};
