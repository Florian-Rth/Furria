import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { saveLabelOf, saveTextOf, UNDO_TEXT } from '../edit-copy';

export const RehearsalEditOverlay: FC = () => {
  const { undo, save } = useEditor();
  const saveText = saveTextOf(save.status);
  const saveLabel = saveLabelOf(save.status);
  const bar =
    undo.shown === null ? null : (
      <KkRehearsalEditor.Undo
        text={undo.shown.text}
        fact={undo.shown.fact}
        actionText={UNDO_TEXT}
        busy={undo.shown.busy}
        onUndo={undo.undo}
      />
    );

  return (
    <KkRehearsalEditor.Overlay>
      {bar}
      <KkRehearsalEditor.Saved
        state={save.status}
        text={saveText}
        label={saveLabel}
        onRetry={save.retry}
      />
    </KkRehearsalEditor.Overlay>
  );
};
