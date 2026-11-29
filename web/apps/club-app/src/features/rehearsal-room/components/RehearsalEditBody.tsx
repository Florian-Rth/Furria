import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { EditorContext } from '../edit-context';
import { EDITOR_SCREEN_LABEL } from '../edit-copy';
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
import { RehearsalEditCheck } from './RehearsalEditCheck';
import { RehearsalEditCrop } from './RehearsalEditCrop';
import { RehearsalEditFilePicks } from './RehearsalEditFilePicks';
import { RehearsalEditFormation } from './RehearsalEditFormation';
import { RehearsalEditHistorySheet } from './RehearsalEditHistorySheet';
import { RehearsalEditLine } from './RehearsalEditLine';
import { RehearsalEditLooseSheet } from './RehearsalEditLooseSheet';
import { RehearsalEditSongsSheet } from './RehearsalEditSongsSheet';
import { RehearsalEditSwap } from './RehearsalEditSwap';
import { RehearsalEditTaps } from './RehearsalEditTaps';
import { RehearsalEditVideosSheet } from './RehearsalEditVideosSheet';

interface RehearsalEditBodyProps {
  source: EditorSource;
  routes: EditorRoutes;
  uploads: VideoUploads;
}

export const RehearsalEditBody: FC<RehearsalEditBodyProps> = ({ source, routes, uploads }) => {
  const screen = useEditorScreen(source, routes, uploads);
  const intake = useSongIntake(screen, routes.openCrop);
  const songs = useEditorSongs(screen, routes.openCrop, intake.add);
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
  const free = routes.tapsOpen ? (
    <RehearsalEditTaps from={routes.tapsFrom} editor={routes.editor} onLeave={routes.close} />
  ) : (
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
  const pictured =
    routes.picture === null ? (
      free
    ) : (
      <RehearsalEditFormation
        stepId={routes.picture.stepId}
        way={routes.picture.way}
        editor={routes.editor}
        onLeave={routes.close}
      />
    );
  const swapped =
    routes.swapStepId === null ? (
      pictured
    ) : (
      <RehearsalEditSwap
        key={routes.swapStepId}
        stepId={routes.swapStepId}
        editor={routes.editor}
        onLeave={routes.close}
      />
    );
  const line =
    checked === null ? (
      swapped
    ) : (
      <RehearsalEditCheck key={checked.videoId} video={checked} onLeave={routes.close} />
    );
  const zones =
    screen.crop === null ? (
      line
    ) : (
      <RehearsalEditCrop key={screen.crop.song.songId} crop={screen.crop} onLeave={routes.close} />
    );

  if (lost !== null) {
    return <Navigate to={lost.to} params={lost.params} search={lost.search} replace />;
  }

  return (
    <EditorContext value={screen}>
      <KkRehearsalEditor label={EDITOR_SCREEN_LABEL} layout={layout}>
        {zones}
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
