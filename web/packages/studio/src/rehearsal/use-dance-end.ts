import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useEffect } from 'react';

const DANCE_START = 0;

export const useDanceEnd = (playback: StudioPlayback, toggle: () => void): (() => void) => {
  const { player, steps, state } = playback;
  const danceEnd = steps.at(-1)?.endSeconds ?? null;
  const past = usePlaybackSelection(player, (seconds) => danceEnd !== null && seconds >= danceEnd);

  useEffect(() => {
    if (past && state.playing && state.loop === null && danceEnd !== null) {
      player.pause();
      player.seek(danceEnd);
    }
  }, [past, state.playing, state.loop, danceEnd, player]);

  return () => {
    if (past && !state.playing && state.loop === null) {
      player.seek(DANCE_START);
    }
    toggle();
  };
};
