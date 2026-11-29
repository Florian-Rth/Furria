import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { SONGS_OPEN_LABEL, VIDEOS_OPEN_LABEL } from '../edit-copy';
import type { EditorPicks } from '../edit-picks';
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
  picks: EditorPicks;
  onOpenSongs: () => void;
  onOpenVideos: () => void;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({
  songs,
  intake,
  replacement,
  waiting,
  loose,
  videos,
  picks,
  onOpenSongs,
  onOpenVideos,
}) => {
  const { full, practice, uploads } = useEditor();
  const tools = useEditorTools(songs, intake, replacement, waiting, loose, videos);
  const stripSongs = {
    chain: songs.chain,
    selectedSongId: songs.selected?.song.songId ?? null,
    onTap: picks.song,
  };
  const stripLoose = {
    chips: loose.chips,
    selectedKey: loose.selected?.key ?? null,
    onTap: picks.loose,
  };
  const stripVideos = {
    selectedVideoId: videos.selected?.videoId ?? null,
    draft: null,
    onTap: picks.video,
  };
  const songList =
    songs.chain.length === 0 ? null : { label: SONGS_OPEN_LABEL, onOpen: onOpenSongs };
  const videoList =
    full.videos.length === 0 && uploads.rows.length === 0
      ? null
      : { label: VIDEOS_OPEN_LABEL, onOpen: onOpenVideos };

  return (
    <>
      <RehearsalEditPicture chosen={videos.selected} />
      <RehearsalEditStrip
        songs={stripSongs}
        songList={songList}
        videoList={videoList}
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
