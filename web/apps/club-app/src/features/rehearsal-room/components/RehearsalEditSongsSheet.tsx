import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { Fragment } from 'react';
import { ADD_SONG, INSERT_SONG, NO_MUSIC, SONGS_TITLE } from '../edit-copy';
import { uploadsCaptionOf } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import type { SongIntake } from '../hooks/use-song-intake';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditSongsSheetProps {
  open: boolean;
  songs: EditorSongs;
  intake: SongIntake;
  onClose: () => void;
}

export const RehearsalEditSongsSheet: FC<RehearsalEditSongsSheetProps> = ({
  open,
  songs,
  intake,
  onClose,
}) => {
  const locked = songs.busy || intake.busy;
  const uploads = uploadsCaptionOf(intake.files.rows);
  const rows = songs.rows.map((row) => (
    <Fragment key={row.key}>
      <KkRehearsalEditor.Insert
        text={INSERT_SONG}
        label={row.insert.label}
        disabled={locked}
        onPress={row.insert.onPress}
      />
      <KkRehearsalEditor.Song
        number={row.number}
        name={row.name}
        meta={row.meta}
        up={row.up}
        down={row.down}
        remove={row.remove}
        busy={songs.busy}
      />
    </Fragment>
  ));
  const empty =
    songs.rows.length === 0 ? <KkRehearsalEditor.Note text={NO_MUSIC} tone="quiet" /> : null;
  const uploading =
    uploads === null ? null : <KkRehearsalEditor.Note text={uploads.line} tone="quiet" />;
  const addAtEnd = (): void => {
    intake.add(null);
  };

  return (
    <KkBottomDrawer open={open} label={SONGS_TITLE} closeLabel={CLOSE_LABEL} onClose={onClose}>
      <KkRehearsalEditor.Sheet>
        {empty}
        <KkRehearsalEditor.List label={SONGS_TITLE}>
          {rows}
          <KkRehearsalEditor.Insert
            text={ADD_SONG}
            label={ADD_SONG}
            disabled={locked}
            onPress={addAtEnd}
          />
        </KkRehearsalEditor.List>
        {uploading}
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
