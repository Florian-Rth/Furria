import { cellIndexAtSeconds } from '@furria/studio/practice-counts';
import { cutClockOf } from '@furria/studio/studio-copy';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useEditor } from '../edit-context';
import { lineBeatOf } from '../edit-view';
import { practicePlaceOf } from '../practice-line';

export interface LineTime {
  time: string;
  beat: string | null;
}

export const useLineTime = (): LineTime => {
  const { playback, practice } = useEditor();
  const cells = practicePlaceOf(playback, practice.step)?.counts.cells ?? [];
  const time = usePlaybackSelection(playback.player, cutClockOf);
  const index = usePlaybackSelection(playback.player, (seconds) =>
    cellIndexAtSeconds(cells, seconds),
  );

  return { time, beat: lineBeatOf(cells, index) };
};
