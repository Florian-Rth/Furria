import { refusalMessageOf } from '@furria/api-client';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { DomainChange } from '@/lib/query/reads';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import { LOGO_HIDDEN_NOTICE } from './print-logo-copy';
import type { PrintLogoBody, PrintLogoOwner, PrintLogoRef } from './requests';
import {
  requestGroupPrintLogoCounts,
  requestPrintLogoCreation,
  requestPrintLogoHiding,
  requestPrintLogos,
} from './requests';
import type { CreatedPrintLogo, GroupPrintLogoCounts, PrintLogos } from './schemas';

export const PRINT_LOGO_CHANGES: readonly DomainChange[] = ['clothingPersonalisation', 'media'];

const failureNoticeOf = (error: Error): string | null =>
  refusalMessageOf(error) ?? toWriteErrorMessage(error);

const FAILURE = { failure: failureNoticeOf };

export const usePrintLogosQuery = (
  owner: PrintLogoOwner,
  enabled: boolean,
): UseQueryResult<PrintLogos, Error> =>
  useQuery({
    queryKey:
      owner.kind === 'club' ? queryKeys.clubPrintLogos : queryKeys.groupPrintLogos(owner.groupId),
    queryFn: () => withFreshAccessToken((accessToken) => requestPrintLogos(owner, accessToken)),
    enabled,
  });

export const useGroupPrintLogoCountsQuery = (
  enabled: boolean,
): UseQueryResult<GroupPrintLogoCounts, Error> =>
  useQuery({
    queryKey: queryKeys.groupPrintLogoCounts,
    queryFn: () => withFreshAccessToken(requestGroupPrintLogoCounts),
    enabled,
  });

export const usePrintLogoCreation = (): UseMutationResult<CreatedPrintLogo, Error, PrintLogoBody> =>
  useApiMutation({
    request: requestPrintLogoCreation,
    changes: PRINT_LOGO_CHANGES,
    notice: FAILURE,
  });

export const usePrintLogoHiding = (): UseMutationResult<void, Error, PrintLogoRef> =>
  useApiMutation({
    request: requestPrintLogoHiding,
    changes: PRINT_LOGO_CHANGES,
    notice: { ...FAILURE, success: () => LOGO_HIDDEN_NOTICE },
  });
