import { useKkNotice } from '@furria/ui/KkNotice';
import { useState } from 'react';
import type { PrintLogo } from '@/features/manage-clothing/print-schemas';
import { useMyPrintLogoHiding } from '../api';
import { LOGO_HIDDEN_NOTICE } from '../template-copy';

export interface OwnLogoHide {
  open: boolean;
  busy: boolean;
  logoName: string;
  ask: (printLogoId: number) => void;
  confirm: () => void;
  close: () => void;
}

export const useOwnLogoHide = (
  logos: readonly PrintLogo[],
  onHidden: (printLogoId: number) => void,
): OwnLogoHide => {
  const hiding = useMyPrintLogoHiding();
  const raiseNotice = useKkNotice();
  const [asked, setAsked] = useState<number | null>(null);
  const logo = logos.find((entry) => entry.printLogoId === asked && entry.isMine);

  return {
    open: logo !== undefined,
    busy: hiding.isPending,
    logoName: logo?.name ?? '',
    ask: setAsked,
    confirm: () => {
      if (logo === undefined) {
        return;
      }
      hiding.mutate(logo.printLogoId, {
        onSuccess: () => {
          setAsked(null);
          onHidden(logo.printLogoId);
          raiseNotice({ tone: 'success', message: LOGO_HIDDEN_NOTICE });
        },
      });
    },
    close: () => {
      setAsked(null);
    },
  };
};
