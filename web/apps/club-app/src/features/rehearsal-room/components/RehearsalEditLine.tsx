import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { SONGS_OPEN_LABEL } from '../edit-copy';
import { editorToolsOf } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTools } from './RehearsalEditTools';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditLineProps {
  songs: EditorSongs;
  onOpenSongs: () => void;
  onOpenTaps: (fromSeconds: number) => void;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({
  songs,
  onOpenSongs,
  onOpenTaps,
}) => {
  const { practice } = useEditor();
  const { selected } = songs;
  const stripSongs = {
    chain: songs.chain,
    selectedSongId: selected?.song.songId ?? null,
    onTap: songs.select,
  };
  const songList =
    songs.chain.length === 0 ? null : { label: SONGS_OPEN_LABEL, onOpen: onOpenSongs };
  const tools = editorToolsOf(selected, practice.step);

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip songs={stripSongs} songList={songList} />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditTools tools={tools} songs={songs} onOpenTaps={onOpenTaps} />
    </>
  );
};
