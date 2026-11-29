import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { SONGS_OPEN_LABEL } from '../edit-copy';
import type { WaitingSong } from '../hooks/use-crop-route';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useEditorTools } from '../hooks/use-editor-tools';
import type { EditorVideos } from '../hooks/use-editor-videos';
import type { EditorLoose } from '../hooks/use-loose-steps';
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
  loose: EditorLoose;
  videos: EditorVideos;
  onOpenSongs: () => void;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({
  songs,
  intake,
  replacement,
  waiting,
  loose,
  videos,
  onOpenSongs,
}) => {
  const { practice } = useEditor();
  const tools = useEditorTools(songs, intake, replacement, waiting, loose, videos);
  const { selected } = songs;
  const stripSongs = {
    chain: songs.chain,
    selectedSongId: selected?.song.songId ?? null,
    onTap: (songId: number) => {
      loose.unselect();
      videos.unselect();
      songs.select(songId);
    },
  };
  const stripLoose = {
    chips: loose.chips,
    selectedKey: loose.selected?.key ?? null,
    onTap: (key: string) => {
      songs.unselect();
      videos.unselect();
      loose.select(key);
    },
  };
  const stripVideos = {
    selectedVideoId: videos.selected?.videoId ?? null,
    draft: null,
    onTap: (videoId: number) => {
      songs.unselect();
      loose.unselect();
      videos.select(videoId);
    },
  };
  const songList =
    songs.chain.length === 0 ? null : { label: SONGS_OPEN_LABEL, onOpen: onOpenSongs };

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip
        songs={stripSongs}
        songList={songList}
        loose={stripLoose}
        videos={stripVideos}
      />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditTools
        tools={tools}
        songs={songs}
        intake={intake}
        replacement={replacement}
        loose={loose}
        videos={videos}
      />
    </>
  );
};
