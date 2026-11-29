import { songNameOf } from '@furria/studio/studio-copy';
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
}

export const useCropRoute = ({ full, crop }: EditorScreen, routes: EditorRoutes): CropRoute => {
  const cropSong = full.songs.find((song) => song.songId === routes.cropSongId) ?? null;

  return {
    lost: routes.cropSongId !== null && cropSong === null ? routes.editor : null,
    waiting:
      cropSong === null || crop !== null
        ? null
        : { name: songNameOf(cropSong.fileName), onLeave: routes.close },
  };
};
