import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { SONGS_TITLE } from '../edit-copy';
import type { EditorSongs } from '../hooks/use-editor-songs';
import type { SongIntake } from '../hooks/use-song-intake';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditSongList } from './RehearsalEditSongList';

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
}) => (
  <KkBottomDrawer open={open} label={SONGS_TITLE} closeLabel={CLOSE_LABEL} onClose={onClose}>
    <KkRehearsalEditor.Sheet>
      <RehearsalEditSongList songs={songs} intake={intake} />
    </KkRehearsalEditor.Sheet>
  </KkBottomDrawer>
);
