import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { SONGS_OPEN_LABEL } from '../edit-copy';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { RehearsalEditLineTools } from './RehearsalEditLineTools';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditSongTools } from './RehearsalEditSongTools';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

const NO_CUT_AWAY = [] as const;

interface RehearsalEditLineProps {
  songs: EditorSongs;
  onOpenSongs: () => void;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({ songs, onOpenSongs }) => {
  const { practice } = useEditor();
  const { selected } = songs;
  const stripSongs = {
    chain: songs.chain,
    selectedSongId: selected?.song.songId ?? null,
    onTap: songs.select,
  };
  const songList =
    songs.chain.length === 0 ? null : { label: SONGS_OPEN_LABEL, onOpen: onOpenSongs };
  const tools =
    selected === null ? (
      <RehearsalEditLineTools chain={songs.chain} />
    ) : (
      <RehearsalEditSongTools songs={songs} selected={selected} />
    );

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip songs={stripSongs} cutAway={NO_CUT_AWAY} songList={songList} />
      <RehearsalPracticeDock practice={practice} />
      {tools}
    </>
  );
};
