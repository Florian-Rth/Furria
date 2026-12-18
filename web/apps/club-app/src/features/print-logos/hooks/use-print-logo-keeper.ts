import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { usePrintLogoCreation, usePrintLogoHiding, usePrintLogosQuery } from '../api';
import type { PrintLogoOwner } from '../requests';
import { requestPrintLogoHiding } from '../requests';
import type { PrintLogo } from '../schemas';
import type { PrintLogoUpload } from './use-print-logo-upload';
import { usePrintLogoUpload } from './use-print-logo-upload';

export interface PrintLogoKeeping extends PrintLogoUpload {
  logos: readonly PrintLogo[] | null;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  hidingId: number | null;
  hide: (printLogoId: number) => void;
}

export const usePrintLogoKeeper = (
  owner: PrintLogoOwner,
  onAdded?: (printLogoId: number) => void,
): PrintLogoKeeping => {
  const query = usePrintLogosQuery(owner, true);
  const creation = usePrintLogoCreation();
  const hiding = usePrintLogoHiding();
  const upload = usePrintLogoUpload({
    create: (draft) => creation.mutateAsync({ owner, ...draft }),
    discard: (printLogoId) =>
      withFreshAccessToken((accessToken) =>
        requestPrintLogoHiding({ owner, printLogoId }, accessToken),
      ),
    onAdded,
  });

  return {
    ...upload,
    logos: query.data?.logos ?? null,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    hidingId: hiding.isPending ? (hiding.variables?.printLogoId ?? null) : null,
    hide: (printLogoId) => {
      hiding.mutate({ owner, printLogoId });
    },
  };
};
