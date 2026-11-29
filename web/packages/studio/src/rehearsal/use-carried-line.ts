import { useEffect, useRef } from 'react';
import type { StudioPlayback } from '../player/use-studio-playback';
import { lineMomentOf, lineSecondsOf } from './carried-line';

export const useCarriedLine = ({ player, segments, length }: StudioPlayback): void => {
  const known = useRef({ player, segments });

  useEffect(() => {
    const previous = known.current;
    if (previous.player === player) {
      known.current = { player, segments };
      return;
    }

    const moment = lineMomentOf(previous.segments, previous.player.position());
    known.current = { player, segments };
    player.seek(lineSecondsOf(segments, length, moment));
  }, [player, segments, length]);
};
