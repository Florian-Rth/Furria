import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  saveLabelOf,
  saveTextOf,
  UNDO_ACTION_ICON,
  UNDO_ACTION_TEXT,
  VIDEO_UPLOAD_DISMISS,
  VIDEO_UPLOAD_LABEL,
} from '../edit-copy';
import { uploadsChipOf } from '../edit-view';

export const RehearsalEditOverlay: FC = () => {
  const { undo, save, uploads } = useEditor();
  const saveText = saveTextOf(save.status);
  const saveLabel = saveLabelOf(save.status);
  const chip = uploadsChipOf(uploads.rows);
  const bar =
    undo.shown === null ? null : (
      <KkRehearsalEditor.Undo
        text={undo.shown.text}
        fact={undo.shown.fact}
        actionText={UNDO_ACTION_TEXT[undo.shown.action]}
        actionIcon={UNDO_ACTION_ICON[undo.shown.action]}
        busy={undo.shown.busy}
        onUndo={undo.undo}
      />
    );
  const uploading =
    chip === null ? null : (
      <KkRehearsalEditor.Upload
        text={chip.text}
        label={chip.failed ? VIDEO_UPLOAD_DISMISS : VIDEO_UPLOAD_LABEL}
        failed={chip.failed}
        onDismiss={uploads.dismiss}
      />
    );

  return (
    <KkRehearsalEditor.Overlay>
      {bar}
      {uploading}
      <KkRehearsalEditor.Saved
        state={save.status}
        text={saveText}
        label={saveLabel}
        onRetry={save.retry}
      />
    </KkRehearsalEditor.Overlay>
  );
};
