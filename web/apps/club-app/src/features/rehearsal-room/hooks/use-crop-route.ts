import { songNameOf } from '@furria/studio/studio-copy';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import { isCheckableVideo } from '../edit-view';
import type { RehearsalLink } from '../rehearsal-links';
import type { EditorScreen } from './use-editor-screen';
import type { EditorRoutes } from './use-rehearsal-editor';

export interface WaitingSong {
  name: string;
  onLeave: () => void;
}

export interface CropRoute {
  lost: RehearsalLink | null;
  waiting: WaitingSong | null;
  checked: StudioVideo | null;
}

export const useCropRoute = ({ full, crop }: EditorScreen, routes: EditorRoutes): CropRoute => {
  const cropSong = full.songs.find((song) => song.songId === routes.cropSongId) ?? null;
  const checked =
    full.videos.find((video) => video.videoId === routes.checkVideoId && isCheckableVideo(video)) ??
    null;
  const cropLost = routes.cropSongId !== null && cropSong === null;
  const checkLost = routes.checkVideoId !== null && (checked === null || full.songs.length === 0);

  return {
    lost: cropLost || checkLost ? routes.editor : null,
    checked,
    waiting:
      cropSong === null || crop !== null
        ? null
        : { name: songNameOf(cropSong.fileName), onLeave: routes.close },
  };
};
