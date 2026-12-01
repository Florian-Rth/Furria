import { useState } from 'react';
import { useGoBackTo } from '@/lib/use-go-back-to';
import { toWriteErrorMessage } from '@/lib/write-error';
import { ACT_KINDS_PATH } from '../act-kinds-paths';
import { useArchiveActKindMutation } from '../api';
import type { ActKind } from '../schemas';

export interface ActKindArchiveControl {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  rejection: string | null;
  isSaving: boolean;
  submit: () => void;
}

export const useActKindArchive = (kind: ActKind): ActKindArchiveControl => {
  const [isOpen, setIsOpen] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const mutation = useArchiveActKindMutation();
  const goBackTo = useGoBackTo();

  return {
    isOpen,
    open: () => {
      setRejection(null);
      setIsOpen(true);
    },
    close: () => {
      setIsOpen(false);
    },
    rejection,
    isSaving: mutation.isPending,
    submit: () => {
      setRejection(null);
      void mutation.mutateAsync({ actKindId: kind.actKindId, name: kind.name }).then(
        () => {
          setIsOpen(false);
          void goBackTo({ to: ACT_KINDS_PATH, ignoreBlocker: true });
        },
        (error: Error) => {
          setRejection(toWriteErrorMessage(error));
        },
      );
    },
  };
};
