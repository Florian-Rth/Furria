import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkScreenStatus } from '@furria/ui/KkScreenStatus';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  saveLabelOf,
  saveTextOf,
  UNDO_ACTION_ICON,
  UNDO_ACTION_TEXT,
  undoLabelOf,
} from '../edit-copy';

export const RehearsalEditSaveStatus: FC = () => {
  const { save, undo } = useEditor();
  const offer = save.status === 'failed' ? null : undo.shown;

  if (offer !== null) {
    return (
      <KkScreenStatus>
        <KkRehearsalEditor.Undo
          label={undoLabelOf(offer.text, offer.fact, offer.action)}
          actionText={UNDO_ACTION_TEXT[offer.action]}
          actionIcon={UNDO_ACTION_ICON[offer.action]}
          busy={offer.busy}
          onUndo={undo.undo}
        />
      </KkScreenStatus>
    );
  }

  const text = saveTextOf(save.status);
  const label = saveLabelOf(save.status);

  return (
    <KkScreenStatus>
      <KkRehearsalEditor.Saved state={save.status} text={text} label={label} onRetry={save.retry} />
    </KkScreenStatus>
  );
};
