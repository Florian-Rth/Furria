import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import type { OwnLogoHide } from '../hooks/use-own-logo-hide';
import {
  LOGO_HIDE_CONFIRM,
  LOGO_HIDE_EYEBROW,
  LOGO_HIDE_KEEP,
  LOGO_HIDE_QUESTION,
  LOGO_HIDE_TEXT,
  LOGO_LABEL,
} from '../template-copy';

interface ClothingLogoHideDialogProps {
  hide: OwnLogoHide;
}

export const ClothingLogoHideDialog: FC<ClothingLogoHideDialogProps> = ({ hide }) => {
  const facts = [{ label: LOGO_LABEL, value: hide.logoName }];

  return (
    <KkConfirmDialog
      open={hide.open}
      onClose={hide.close}
      onConfirm={hide.confirm}
      tone="danger"
      eyebrow={LOGO_HIDE_EYEBROW}
      question={LOGO_HIDE_QUESTION}
      explanation={LOGO_HIDE_TEXT}
      facts={facts}
      confirmLabel={LOGO_HIDE_CONFIRM}
      cancelLabel={LOGO_HIDE_KEEP}
      closeLabel={LOGO_HIDE_KEEP}
      busy={hide.busy}
    />
  );
};
