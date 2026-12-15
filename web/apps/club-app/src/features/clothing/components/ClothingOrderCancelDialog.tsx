import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import {
  CANCEL_CONFIRM_LABEL,
  CANCEL_CONFIRM_TEXT,
  CANCEL_CONFIRM_TITLE,
  CANCEL_LABEL,
  KEEP_LABEL,
} from '../clothing-copy';
import type { ClothingOrderCancel } from '../hooks/use-clothing-order-page';

interface ClothingOrderCancelDialogProps {
  cancel: ClothingOrderCancel;
}

export const ClothingOrderCancelDialog: FC<ClothingOrderCancelDialogProps> = ({ cancel }) => (
  <KkConfirmDialog
    open={cancel.open}
    onClose={cancel.close}
    onConfirm={cancel.confirm}
    tone="danger"
    eyebrow={CANCEL_LABEL}
    question={CANCEL_CONFIRM_TITLE}
    explanation={CANCEL_CONFIRM_TEXT}
    facts={cancel.facts}
    confirmLabel={CANCEL_CONFIRM_LABEL}
    cancelLabel={KEEP_LABEL}
    closeLabel={KEEP_LABEL}
    busy={cancel.busy}
  />
);
