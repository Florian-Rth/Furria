import { freeMusicAt } from '@furria/studio/line-steps';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useEditor } from '../edit-context';
import { lineStepsOf } from '../edit-view';

export interface FreeLine {
  startLocked: boolean;
  start: () => void;
}

export const useFreeLine = (openTaps: (fromSeconds: number) => void): FreeLine => {
  const { playback } = useEditor();
  const { player, length, steps } = playback;
  const lineSteps = lineStepsOf(steps);
  const free = usePlaybackSelection(
    player,
    (seconds) => freeMusicAt(lineSteps, length, seconds) !== null,
  );

  return {
    startLocked: !free,
    start: () => {
      const fromSeconds = player.position();
      if (freeMusicAt(lineSteps, length, fromSeconds) === null) {
        return;
      }
      if (!player.state().playing) {
        player.play();
      }
      openTaps(fromSeconds);
    },
  };
};
