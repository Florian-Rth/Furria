import { useState } from 'react';
import type { RestoreLoss } from '../design-restore';
import { restoreNoticeOf } from '../template-copy';

export interface RestoreNotice {
  notice: string | null;
  dismiss: () => void;
}

interface LatchedLosses {
  losses: readonly RestoreLoss[];
  basis: string;
}

export const useRestoreNotice = (
  settledLosses: readonly RestoreLoss[] | null,
  basis = '',
): RestoreNotice => {
  const [latched, setLatched] = useState<LatchedLosses | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (settledLosses !== null && (latched === null || latched.basis !== basis)) {
    setLatched({ losses: settledLosses, basis });
  }

  return {
    notice:
      dismissed || latched === null || latched.losses.length === 0
        ? null
        : restoreNoticeOf(latched.losses),
    dismiss: () => {
      setDismissed(true);
    },
  };
};
