import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useEditor } from '../edit-context';
import type { ChainSong } from '../edit-view';
import type { EditorSongs } from './use-editor-songs';
import { splitAtOf } from './use-editor-songs';

export interface SongToolsView {
  cropLocked: boolean;
  splitLocked: boolean;
}

export const useSongToolsView = (songs: EditorSongs, selected: ChainSong): SongToolsView => {
  const { playback } = useEditor();
  const canSplit = usePlaybackSelection(
    playback.player,
    (seconds) => splitAtOf(selected, seconds) !== null,
  );

  return { cropLocked: songs.busy, splitLocked: songs.busy || !canSplit };
};
