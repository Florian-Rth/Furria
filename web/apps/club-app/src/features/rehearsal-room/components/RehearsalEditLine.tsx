import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  SONGS_CLOSE,
  SONGS_OPEN_LABEL,
  SONGS_TITLE,
  VIDEOS_CLOSE,
  VIDEOS_OPEN_LABEL,
  VIDEOS_TITLE,
} from '../edit-copy';
import type { EditorPicks } from '../edit-picks';
import type { WaitingSong } from '../hooks/use-crop-route';
import { useEditPicture } from '../hooks/use-edit-picture';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useEditorTools } from '../hooks/use-editor-tools';
import type { EditorVideos } from '../hooks/use-editor-videos';
import type { EditorLoose } from '../hooks/use-loose-steps';
import type { SongIntake } from '../hooks/use-song-intake';
import type { SongReplacement } from '../hooks/use-song-replacement';
import { useStripWalks } from '../hooks/use-strip-walks';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditListTools } from './RehearsalEditListTools';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditSongList } from './RehearsalEditSongList';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTools } from './RehearsalEditTools';
import { RehearsalEditVideoList } from './RehearsalEditVideoList';

interface RehearsalEditLineProps {
  songs: EditorSongs;
  intake: SongIntake;
  replacement: SongReplacement;
  waiting: WaitingSong | null;
  loose: EditorLoose;
  videos: EditorVideos;
  picks: EditorPicks;
}

export const RehearsalEditLine: FC<RehearsalEditLineProps> = ({
  songs,
  intake,
  replacement,
  waiting,
  loose,
  videos,
  picks,
}) => {
  const { full, uploads, wide, routes } = useEditor();
  const tools = useEditorTools(songs, intake, replacement, waiting, loose, videos);
  const picture = useEditPicture(videos.selected);
  const walks = useStripWalks();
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
    songs.chain.length === 0 ? null : { label: SONGS_OPEN_LABEL, onOpen: routes.openSongs };
  const videoList =
    full.videos.length === 0 && uploads.rows.length === 0
      ? null
      : { label: VIDEOS_OPEN_LABEL, onOpen: routes.openVideos };
  const lineTools = (
    <RehearsalEditTools
      tools={tools}
      songs={songs}
      intake={intake}
      replacement={replacement}
      loose={loose}
      videos={videos}
    />
  );
  const videosOrLineTools =
    wide && routes.videosOpen ? (
      <RehearsalEditListTools title={VIDEOS_TITLE} closeLabel={VIDEOS_CLOSE} onClose={routes.close}>
        <RehearsalEditVideoList onShow={picks.showVideo} />
      </RehearsalEditListTools>
    ) : (
      lineTools
    );
  const panelTools =
    wide && routes.songsOpen ? (
      <RehearsalEditListTools title={SONGS_TITLE} closeLabel={SONGS_CLOSE} onClose={routes.close}>
        <RehearsalEditSongList songs={songs} intake={intake} />
      </RehearsalEditListTools>
    ) : (
      videosOrLineTools
    );

  const strip = (
    <RehearsalEditStrip
      songs={stripSongs}
      songList={songList}
      videoList={videoList}
      loose={stripLoose}
      videos={stripVideos}
      walks={walks}
    />
  );

  return (
    <RehearsalEditFrame
      picture={<RehearsalEditPicture picture={picture} />}
      mini={<RehearsalEditMini picture={picture} />}
      strip={strip}
      tools={panelTools}
    />
  );
};
