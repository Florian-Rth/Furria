import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { NO_MUSIC, SONGS_TITLE } from '../edit-copy';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditSongsSheetProps {
  open: boolean;
  songs: EditorSongs;
  onClose: () => void;
}

export const RehearsalEditSongsSheet: FC<RehearsalEditSongsSheetProps> = ({
  open,
  songs,
  onClose,
}) => {
  const rows = songs.rows.map((row) => (
    <KkRehearsalEditor.Song
      key={row.key}
      number={row.number}
      name={row.name}
      meta={row.meta}
      up={row.up}
      down={row.down}
      busy={songs.busy}
    />
  ));
  const list =
    songs.rows.length === 0 ? (
      <KkRehearsalEditor.Note text={NO_MUSIC} tone="quiet" />
    ) : (
      <KkRehearsalEditor.List label={SONGS_TITLE}>{rows}</KkRehearsalEditor.List>
    );

  return (
    <KkBottomDrawer open={open} label={SONGS_TITLE} closeLabel={CLOSE_LABEL} onClose={onClose}>
      <KkRehearsalEditor.Sheet>{list}</KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
