import type { StudioDocumentEdit } from '@furria/studio/studio-document-edit';
import type { StudioEditor } from '@furria/studio/studio-editor';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import {
  adoptStudio,
  holdStudioEditor,
  openStudioEditor,
  releaseStudioEditor,
} from '../studio-editor-store';

const editsOf = (
  editor: StudioEditor<ActStudio>,
  studio: ActStudio,
): StudioDocumentEdit<ActStudio> => ({
  studio,
  change: editor.change,
  newLocalId: editor.newLocalId,
  startGesture: editor.startGesture,
  endGesture: editor.endGesture,
  direct: editor.direct,
});

export const useStudioDocument = (
  actId: number,
  source: ActStudio,
): StudioDocumentEdit<ActStudio> => {
  const queryClient = useQueryClient();
  const editor = openStudioEditor(actId, source, queryClient);
  const snapshot = useSyncExternalStore(editor.subscribe, editor.snapshot);

  useEffect(() => {
    holdStudioEditor(actId);

    return () => {
      releaseStudioEditor(actId);
    };
  }, [actId]);

  useEffect(() => {
    adoptStudio(actId, source);
  }, [actId, source]);

  return editsOf(editor, snapshot.studio);
};
