import type { MixPlayer } from '@furria/studio/mix-player';
import type { StepPicture } from '@furria/studio/step-pictures';
import { KEY_TOLERANCE_SECONDS } from '@furria/studio/studio-edits';
import { useEffect } from 'react';

export const usePictureLine = (player: MixPlayer, picture: StepPicture | null): void => {
  const from = picture === null ? null : (picture.walkRoom?.start ?? picture.at);
  const to = picture?.at ?? null;

  useEffect(() => {
    if (from === null || to === null) {
      return;
    }
    const position = player.position();
    if (position < from - KEY_TOLERANCE_SECONDS || position > to + KEY_TOLERANCE_SECONDS) {
      player.seek(to);
    }
  }, [player, from, to]);
};
