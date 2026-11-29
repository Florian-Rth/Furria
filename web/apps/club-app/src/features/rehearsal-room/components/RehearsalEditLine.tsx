import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { SONGS_OPEN_LABEL } from '../edit-copy';
import type { WaitingSong } from '../hooks/use-crop-route';
import type { EditorSongs } from '../hooks/use-editor-songs';
import type { SongIntake } from '../hooks/use-song-intake';
import type { SongReplacement } from '../hooks/use-song-replacement';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTools } from './RehearsalEditTools';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

const NO_CUT_AWAY = [] as const;

interface RehearsalEditLineProps {
  songs: EditorSongs;
  intake: SongIntake;
  replacement: SongReplacement;
  waiting: WaitingSong | null;
  onOpenSongs: () => void;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({
  songs,
  intake,
  replacement,
  waiting,
  onOpenSongs,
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

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip songs={stripSongs} cutAway={NO_CUT_AWAY} songList={songList} />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditTools
        songs={songs}
        intake={intake}
        replacement={replacement}
        waiting={waiting}
      />
    </>
  );
};
