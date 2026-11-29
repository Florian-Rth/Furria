import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { SONGS_OPEN_LABEL } from '../edit-copy';
import type { WaitingSong } from '../hooks/use-crop-route';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useEditorTools } from '../hooks/use-editor-tools';
import type { SongIntake } from '../hooks/use-song-intake';
import type { SongReplacement } from '../hooks/use-song-replacement';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTools } from './RehearsalEditTools';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditLineProps {
  songs: EditorSongs;
  intake: SongIntake;
  replacement: SongReplacement;
  waiting: WaitingSong | null;
  onOpenSongs: () => void;
  onOpenTaps: (fromSeconds: number) => void;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({
  songs,
  intake,
  replacement,
  waiting,
  onOpenSongs,
  onOpenTaps,
}) => {
  const { practice } = useEditor();
  const tools = useEditorTools(songs, intake, replacement, waiting);
  const { selected } = songs;
  const stripSongs = {
    chain: songs.chain,
    selectedSongId: selected?.song.songId ?? null,
    onTap: songs.select,
  };
  const songList =
    songs.chain.length === 0 ? null : { label: SONGS_OPEN_LABEL, onOpen: onOpenSongs };

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip songs={stripSongs} songList={songList} />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditTools
        tools={tools}
        songs={songs}
        intake={intake}
        replacement={replacement}
        onOpenTaps={onOpenTaps}
      />
    </>
  );
};
