import { withFreshAccessToken } from '@/lib/api/session/session-store';
import {
  useGroupPrintLogoCreation,
  useGroupPrintLogoHiding,
  useGroupPrintLogosQuery,
} from '../print-api';
import { requestGroupPrintLogoHiding } from '../print-requests';
import type { PrintLogo } from '../print-schemas';
import type { PrintLogoUpload } from './use-print-logo-upload';
import { usePrintLogoUpload } from './use-print-logo-upload';

export interface GroupPrintLogos extends PrintLogoUpload {
  logos: readonly PrintLogo[] | null;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  hidingId: number | null;
  hide: (printLogoId: number) => void;
}

export const useGroupPrintLogos = (groupId: number): GroupPrintLogos => {
  const query = useGroupPrintLogosQuery(groupId, true);
  const creation = useGroupPrintLogoCreation();
  const hiding = useGroupPrintLogoHiding();
  const upload = usePrintLogoUpload({
    create: (draft) => creation.mutateAsync({ groupId, ...draft }),
    discard: (printLogoId) =>
      withFreshAccessToken((accessToken) =>
        requestGroupPrintLogoHiding({ groupId, printLogoId }, accessToken),
      ),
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
      hiding.mutate({ groupId, printLogoId });
    },
  };
};
