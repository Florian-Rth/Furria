import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import type { LiveEndDialog } from '../hooks/use-live-desk';
import { END_DIALOG } from '../live-direction-copy';

interface LiveDirectionEndDialogProps {
  dialog: LiveEndDialog;
}

export const LiveDirectionEndDialog: FC<LiveDirectionEndDialogProps> = ({ dialog }) => {
  const facts = [{ label: END_DIALOG.played, value: dialog.played }];

  return (
    <KkConfirmDialog
      open={dialog.open}
      onClose={dialog.close}
      onConfirm={dialog.confirm}
      tone="danger"
      eyebrow={END_DIALOG.eyebrow}
      question={END_DIALOG.question}
      explanation={END_DIALOG.explanation}
      facts={facts}
      confirmLabel={END_DIALOG.confirm}
      cancelLabel={END_DIALOG.cancel}
      closeLabel={END_DIALOG.close}
    />
  );
};
