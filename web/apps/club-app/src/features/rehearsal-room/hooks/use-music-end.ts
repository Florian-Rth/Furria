import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useEditor } from '../edit-context';

const END_TOLERANCE_SECONDS = 0.05;

export const useAtMusicEnd = (): boolean => {
  const { playback } = useEditor();
  const { length } = playback;

  return usePlaybackSelection(
    playback.player,
    (seconds) => length === 0 || seconds >= length - END_TOLERANCE_SECONDS,
  );
};
