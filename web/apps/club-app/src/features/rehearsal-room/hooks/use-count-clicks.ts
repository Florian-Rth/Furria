import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useEffect, useState } from 'react';

export interface CountClicks {
  on: boolean;
  toggle: () => void;
}

export const useCountClicks = (playback: StudioPlayback): CountClicks => {
  const [on, setOn] = useState(false);
  const { player } = playback;
  const marks = on ? playback.countMarks : null;

  useEffect(() => {
    player.clickCounts(marks);
  }, [player, marks]);

  useEffect(
    () => () => {
      player.clickCounts(null);
    },
    [player],
  );

  return {
    on,
    toggle: () => {
      setOn((clicking) => !clicking);
    },
  };
};
