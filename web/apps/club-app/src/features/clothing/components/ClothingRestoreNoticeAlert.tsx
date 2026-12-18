import { KkAlert } from '@furria/ui/KkAlert';
import type { FC } from 'react';

interface ClothingRestoreNoticeAlertProps {
  notice: string | null;
  onDismiss: () => void;
}

export const ClothingRestoreNoticeAlert: FC<ClothingRestoreNoticeAlertProps> = ({
  notice,
  onDismiss,
}) => {
  if (notice === null) {
    return null;
  }

  return (
    <KkAlert severity="warning" onClose={onDismiss}>
      {notice}
    </KkAlert>
  );
};
