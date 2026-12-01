import type { MixPlayer } from '@furria/studio/mix-player';
import type { TimelineRange } from '@furria/studio/music-timeline';
import type { StepPicture } from '@furria/studio/step-pictures';
import { KEY_TOLERANCE_SECONDS } from '@furria/studio/studio-edits';
import { useEffect } from 'react';

export const usePictureLine = (
  player: MixPlayer,
  picture: StepPicture | null,
  room: TimelineRange | null,
): void => {
  const at = picture?.at ?? null;
  const from = room?.start ?? null;
  const to = room?.end ?? null;

  useEffect(() => {
    if (at === null || from === null || to === null) {
      return;
    }
    const position = player.position();
    if (position < from - KEY_TOLERANCE_SECONDS || position > to + KEY_TOLERANCE_SECONDS) {
      player.seek(at);
    }
  }, [player, at, from, to]);
};
