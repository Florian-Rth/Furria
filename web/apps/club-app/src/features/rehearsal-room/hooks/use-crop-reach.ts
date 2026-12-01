import { cutReachOf } from '@furria/studio/studio-cuts';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useEditor } from '../edit-context';
import type { SongCropTools } from './use-song-crop';

export interface CropReach {
  startLocked: boolean;
  endLocked: boolean;
}

type ReachKey = 'none' | 'start' | 'end' | 'both';

const reachKeyOf = (tools: SongCropTools, seconds: number): ReachKey => {
  const reach = cutReachOf(tools.cut, seconds, tools.room);
  if (reach.startHere && reach.endHere) {
    return 'both';
  }
  if (reach.startHere) {
    return 'start';
  }

  return reach.endHere ? 'end' : 'none';
};

export const useCropReach = (tools: SongCropTools): CropReach => {
  const { playback } = useEditor();
  const reach = usePlaybackSelection(playback.player, (seconds) => reachKeyOf(tools, seconds));

  return {
    startLocked: tools.committing || (reach !== 'start' && reach !== 'both'),
    endLocked: tools.committing || (reach !== 'end' && reach !== 'both'),
  };
};
