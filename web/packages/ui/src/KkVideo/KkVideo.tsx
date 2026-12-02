import { KkVideoRoot } from './internal/layout/KkVideoRoot';
import { KkVideoBackdrop } from './internal/ui/KkVideoBackdrop';
import { KkVideoClip } from './internal/ui/KkVideoClip';
import { KkVideoFullscreen } from './internal/ui/KkVideoFullscreen';
import { KkVideoPicture } from './internal/ui/KkVideoPicture';
import { KkVideoPlay } from './internal/ui/KkVideoPlay';

export type { KkVideoFit } from './internal/layout/KkVideoRoot';
export type { KkVideoFocus, KkVideoSource } from './internal/ui/KkVideoPicture';

export const KkVideo = Object.assign(KkVideoRoot, {
  Backdrop: KkVideoBackdrop,
  Picture: KkVideoPicture,
  Clip: KkVideoClip,
  Play: KkVideoPlay,
  Fullscreen: KkVideoFullscreen,
});
