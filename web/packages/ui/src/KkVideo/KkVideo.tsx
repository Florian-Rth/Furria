import { KkVideoRoot } from './internal/layout/KkVideoRoot';
import { KkVideoClip } from './internal/ui/KkVideoClip';
import { KkVideoFullscreen } from './internal/ui/KkVideoFullscreen';
import { KkVideoPicture } from './internal/ui/KkVideoPicture';
import { KkVideoPlay } from './internal/ui/KkVideoPlay';

export type { KkVideoFit } from './internal/layout/KkVideoRoot';
export type { KkVideoFocus, KkVideoSource } from './internal/ui/KkVideoPicture';

export const KkVideo = Object.assign(KkVideoRoot, {
  Picture: KkVideoPicture,
  Clip: KkVideoClip,
  Play: KkVideoPlay,
  Fullscreen: KkVideoFullscreen,
});
