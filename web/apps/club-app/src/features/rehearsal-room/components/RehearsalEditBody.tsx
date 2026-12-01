import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { EditorContext } from '../edit-context';
import { EDITOR_SCREEN_LABEL } from '../edit-copy';
import { editorModeOf } from '../edit-mode';
import { editorPicksOf } from '../edit-picks';
import { useCropRoute } from '../hooks/use-crop-route';
import { useEditorScreen } from '../hooks/use-editor-screen';
import { useEditorSongs } from '../hooks/use-editor-songs';
import { useEditorVideos } from '../hooks/use-editor-videos';
import { useLooseSteps } from '../hooks/use-loose-steps';
import type { EditorRoutes, EditorSource } from '../hooks/use-rehearsal-editor';
import { useSongIntake } from '../hooks/use-song-intake';
import { useSongReplacement } from '../hooks/use-song-replacement';
import { useVideoPlacing } from '../hooks/use-video-placing';
import type { VideoUploads } from '../hooks/use-video-uploads';
import { RehearsalEditFilePicks } from './RehearsalEditFilePicks';
import { RehearsalEditHistorySheet } from './RehearsalEditHistorySheet';
import { RehearsalEditLine } from './RehearsalEditLine';
import { RehearsalEditLooseSheet } from './RehearsalEditLooseSheet';
import { RehearsalEditMode } from './RehearsalEditMode';
import { RehearsalEditSaveStatus } from './RehearsalEditSaveStatus';
import { RehearsalEditSongsSheet } from './RehearsalEditSongsSheet';
import { RehearsalEditVideosSheet } from './RehearsalEditVideosSheet';

interface RehearsalEditBodyProps {
  source: EditorSource;
  routes: EditorRoutes;
  uploads: VideoUploads;
}

export const RehearsalEditBody: FC<RehearsalEditBodyProps> = ({ source, routes, uploads }) => {
  const screen = useEditorScreen(source, routes, uploads);
  const intake = useSongIntake(screen, routes.openCrop);
  const songs = useEditorSongs(screen, routes.openCrop, routes.openBeat, intake.add);
  const replacement = useSongReplacement(screen, songs.chain, routes.openCrop, songs.unselect);
  const loose = useLooseSteps(screen, songs.chain);
  const videos = useEditorVideos(screen.studio);
  const picks = editorPicksOf(songs, loose, videos);
  useVideoPlacing(screen);
  const { lost, waiting, checked } = useCropRoute(screen, routes);
  const songsSheetOpen = routes.songsOpen && !screen.wide;
  const videosSheetOpen = routes.videosOpen && !screen.wide;
  const looseSheetOpen = loose.listOpen && !screen.wide;
  const layout = screen.wide ? 'split' : 'column';
  const mode = editorModeOf(routes, screen.crop, checked);
  const line = (
    <RehearsalEditLine
      songs={songs}
      intake={intake}
      replacement={replacement}
      waiting={waiting}
      loose={loose}
      videos={videos}
      picks={picks}
    />
  );

  if (lost !== null) {
    return <Navigate to={lost.to} params={lost.params} search={lost.search} replace />;
  }

  return (
    <EditorContext value={screen}>
      <RehearsalEditSaveStatus />
      <KkRehearsalEditor label={EDITOR_SCREEN_LABEL} layout={layout}>
        <RehearsalEditMode mode={mode} line={line} />
      </KkRehearsalEditor>
      <RehearsalEditFilePicks intake={intake} replacement={replacement} />
      <RehearsalEditSongsSheet
        open={songsSheetOpen}
        songs={songs}
        intake={intake}
        onClose={routes.close}
      />
      <RehearsalEditVideosSheet
        open={videosSheetOpen}
        onShow={picks.showVideo}
        onClose={routes.close}
      />
      <RehearsalEditHistorySheet open={routes.historyOpen} onClose={routes.close} />
      <RehearsalEditLooseSheet open={looseSheetOpen} loose={loose} />
    </EditorContext>
  );
};
