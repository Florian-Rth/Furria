import type { EditorSongs } from './hooks/use-editor-songs';
import type { EditorVideos } from './hooks/use-editor-videos';
import type { EditorLoose } from './hooks/use-loose-steps';

export interface EditorPicks {
  song: (songId: number) => void;
  loose: (key: string) => void;
  video: (videoId: number) => void;
  showVideo: (videoId: number) => void;
}

export const editorPicksOf = (
  songs: EditorSongs,
  loose: EditorLoose,
  videos: EditorVideos,
): EditorPicks => ({
  song: (songId) => {
    loose.unselect();
    videos.unselect();
    songs.select(songId);
  },
  loose: (key) => {
    songs.unselect();
    videos.unselect();
    loose.select(key);
  },
  video: (videoId) => {
    songs.unselect();
    loose.unselect();
    videos.select(videoId);
  },
  showVideo: (videoId) => {
    songs.unselect();
    loose.unselect();
    videos.show(videoId);
  },
});
