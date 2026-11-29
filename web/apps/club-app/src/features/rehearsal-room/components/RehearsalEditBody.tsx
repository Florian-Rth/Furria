import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { EditorContext } from '../edit-context';
import { EDITOR_SCREEN_LABEL } from '../edit-copy';
import { useEditorScreen } from '../hooks/use-editor-screen';
import { useEditorSongs } from '../hooks/use-editor-songs';
import type { EditorRoutes, EditorSource } from '../hooks/use-rehearsal-editor';
import { RehearsalEditCrop } from './RehearsalEditCrop';
import { RehearsalEditHistorySheet } from './RehearsalEditHistorySheet';
import { RehearsalEditLine } from './RehearsalEditLine';
import { RehearsalEditSongsSheet } from './RehearsalEditSongsSheet';
import { RehearsalEditTaps } from './RehearsalEditTaps';

interface RehearsalEditBodyProps {
  source: EditorSource;
  routes: EditorRoutes;
}

export const RehearsalEditBody: FC<RehearsalEditBodyProps> = ({ source, routes }) => {
  const screen = useEditorScreen(source, routes.cropSongId);
  const songs = useEditorSongs(screen, routes.openCrop);
  const lost = routes.cropSongId !== null && screen.crop === null ? routes.editor : null;
  const line = routes.tapsOpen ? (
    <RehearsalEditTaps from={routes.tapsFrom} editor={routes.editor} onLeave={routes.close} />
  ) : (
    <RehearsalEditLine songs={songs} onOpenSongs={routes.openSongs} onOpenTaps={routes.openTaps} />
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
      <KkRehearsalEditor label={EDITOR_SCREEN_LABEL}>{zones}</KkRehearsalEditor>
      <RehearsalEditSongsSheet open={routes.songsOpen} songs={songs} onClose={routes.close} />
      <RehearsalEditHistorySheet open={routes.historyOpen} onClose={routes.close} />
    </EditorContext>
  );
};
