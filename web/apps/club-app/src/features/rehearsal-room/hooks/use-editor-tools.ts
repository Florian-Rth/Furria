import { useEditor } from '../edit-context';
import type { EditorTools } from '../edit-view';
import { editorToolsOf, uploadsCaptionOf } from '../edit-view';
import type { WaitingSong } from './use-crop-route';
import type { EditorSongs } from './use-editor-songs';
import type { EditorVideos } from './use-editor-videos';
import type { EditorLoose } from './use-loose-steps';
import { useAtMusicEnd } from './use-music-end';
import type { SongIntake } from './use-song-intake';
import type { SongReplacement } from './use-song-replacement';

export const useEditorTools = (
  songs: EditorSongs,
  intake: SongIntake,
  replacement: SongReplacement,
  waiting: WaitingSong | null,
  loose: EditorLoose,
  videos: EditorVideos,
): EditorTools => {
  const { practice } = useEditor();
  const atEnd = useAtMusicEnd();

  return editorToolsOf({
    waiting,
    replacing: replacement.active,
    uploads: uploadsCaptionOf(intake.files.rows),
    loose: loose.caption,
    video: videos.selected,
    selected: songs.selected,
    atEnd,
    empty: songs.chain.length === 0,
    step: practice.step,
  });
};
