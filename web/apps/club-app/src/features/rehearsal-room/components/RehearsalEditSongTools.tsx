import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { CROP, EDITOR_TOOLS_LABEL, REMOVE, REPLACE, SPLIT, UNSELECT_SONG } from '../edit-copy';
import type { ChainSong } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useSongToolsView } from '../hooks/use-song-tools-view';

interface RehearsalEditSongToolsProps {
  songs: EditorSongs;
  selected: ChainSong;
  onReplace: (chainSong: ChainSong) => void;
}

export const RehearsalEditSongTools: FC<RehearsalEditSongToolsProps> = ({
  songs,
  selected,
  onReplace,
}) => {
  const view = useSongToolsView(songs, selected);
  const replace = (): void => {
    onReplace(selected);
  };

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Close label={UNSELECT_SONG} onPress={songs.unselect} />
        <KkRehearsalEditor.Title text={selected.name} number={selected.number} />
        <KkRehearsalEditor.Fact text={selected.meta} />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="crop"
          text={CROP}
          disabled={view.cropLocked}
          onPress={songs.crop}
        />
        <KkRehearsalEditor.Tile
          icon="split"
          text={SPLIT}
          disabled={view.splitLocked}
          onPress={songs.split}
        />
        <KkRehearsalEditor.Tile
          icon="upload"
          text={REPLACE}
          disabled={view.cropLocked}
          onPress={replace}
        />
        <KkRehearsalEditor.Tile
          icon="delete"
          text={REMOVE}
          disabled={view.cropLocked}
          onPress={songs.remove}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
