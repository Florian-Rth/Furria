import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  BEAT,
  CROP,
  DONE,
  EDITOR_TOOLS_LABEL,
  SONG_MORE,
  SONG_MORE_TITLE,
  SPLIT,
  UNSELECT_SONG,
} from '../edit-copy';
import type { ChainSong } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useNaming } from '../hooks/use-naming';
import { useSongMenu } from '../hooks/use-song-menu';
import { useSongToolsView } from '../hooks/use-song-tools-view';
import { RehearsalEditNameField } from './RehearsalEditNameField';
import { RehearsalEditNameSheet } from './RehearsalEditNameSheet';
import { RehearsalEditSongMenu } from './RehearsalEditSongMenu';
import { RehearsalEditSongMenuRows } from './RehearsalEditSongMenuRows';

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
  const { wide } = useEditor();
  const view = useSongToolsView(songs, selected);
  const naming = useNaming();
  const menu = useSongMenu(songs, selected, onReplace, naming.start);
  const more = wide ? null : (
    <KkRehearsalEditor.More label={SONG_MORE} open={menu.open} onPress={menu.openMenu} />
  );
  const menuRows = (
    <KkRehearsalEditor.Section label={SONG_MORE_TITLE}>
      <KkRehearsalEditor.Heading text={SONG_MORE_TITLE} />
      <KkRehearsalEditor.Rows>
        <RehearsalEditSongMenuRows menu={menu} />
      </KkRehearsalEditor.Rows>
    </KkRehearsalEditor.Section>
  );
  const inlineMenu = naming.editing ? <RehearsalEditNameField flow={naming} /> : menuRows;
  const inline = wide ? inlineMenu : null;
  const sheets = wide ? null : (
    <>
      <RehearsalEditSongMenu menu={menu} />
      <RehearsalEditNameSheet flow={naming} />
    </>
  );

  return (
    <>
      <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={selected.name} number={selected.number} />
          <KkRehearsalEditor.Fact text={selected.meta} />
          <KkRehearsalEditor.Leave
            text={DONE}
            label={UNSELECT_SONG}
            kind="done"
            onPress={songs.unselect}
          />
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
            icon="flag"
            text={BEAT}
            disabled={view.cropLocked}
            onPress={songs.beat}
          />
          {more}
        </KkRehearsalEditor.Row>
        {inline}
      </KkRehearsalEditor.Tools>
      {sheets}
    </>
  );
};
