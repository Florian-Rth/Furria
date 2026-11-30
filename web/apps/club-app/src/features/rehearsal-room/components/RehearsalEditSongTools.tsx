import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  CROP,
  EDITOR_TOOLS_LABEL,
  REMOVE,
  RENAME,
  REPLACE,
  SPLIT,
  UNSELECT_SONG,
} from '../edit-copy';
import type { ChainSong } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useNaming } from '../hooks/use-naming';
import { useSongToolsView } from '../hooks/use-song-tools-view';
import { RehearsalEditNaming } from './RehearsalEditNaming';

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
  const naming = useNaming();
  const replace = (): void => {
    onReplace(selected);
  };
  const rename = (): void => {
    naming.start({
      kind: 'song',
      songId: selected.song.songId,
      name: selected.song.name,
      title: selected.name,
    });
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
        <KkRehearsalEditor.Tile icon="text" text={RENAME} onPress={rename} />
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
      <RehearsalEditNaming flow={naming} />
    </KkRehearsalEditor.Tools>
  );
};
