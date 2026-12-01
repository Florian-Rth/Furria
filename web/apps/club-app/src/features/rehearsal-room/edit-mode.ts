import type { SongCrop } from '@furria/studio/song-crop';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import type { ActStudio } from '@/features/acts/schemas';
import type { EditorRoutes, PictureRoute } from './hooks/use-rehearsal-editor';

export type EditorMode =
  | { kind: 'crop'; crop: SongCrop<ActStudio> }
  | { kind: 'check'; video: StudioVideo }
  | { kind: 'beat'; songId: number }
  | { kind: 'swap'; stepId: number }
  | { kind: 'picture'; picture: PictureRoute }
  | { kind: 'taps'; from: number | null }
  | { kind: 'line' };

export const editorModeOf = (
  routes: EditorRoutes,
  crop: SongCrop<ActStudio> | null,
  checked: StudioVideo | null,
): EditorMode => {
  if (crop !== null) {
    return { kind: 'crop', crop };
  }
  if (checked !== null) {
    return { kind: 'check', video: checked };
  }
  if (routes.beatSongId !== null) {
    return { kind: 'beat', songId: routes.beatSongId };
  }
  if (routes.swapStepId !== null) {
    return { kind: 'swap', stepId: routes.swapStepId };
  }
  if (routes.picture !== null) {
    return { kind: 'picture', picture: routes.picture };
  }
  if (routes.tapsOpen) {
    return { kind: 'taps', from: routes.tapsFrom };
  }

  return { kind: 'line' };
};
