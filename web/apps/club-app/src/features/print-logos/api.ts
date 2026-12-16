import { refusalMessageOf } from '@furria/api-client';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { DomainChange } from '@/lib/query/reads';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import { LOGO_HIDDEN_NOTICE } from './print-logo-copy';
import type { GroupPrintLogoBody, GroupPrintLogoRef } from './requests';
import {
  requestGroupPrintLogoCounts,
  requestGroupPrintLogoCreation,
  requestGroupPrintLogoHiding,
  requestGroupPrintLogos,
} from './requests';
import type { CreatedPrintLogo, GroupPrintLogoCounts, PrintLogos } from './schemas';

export const PRINT_LOGO_CHANGES: readonly DomainChange[] = ['clothingPersonalisation', 'media'];

const failureNoticeOf = (error: Error): string | null =>
  refusalMessageOf(error) ?? toWriteErrorMessage(error);

const FAILURE = { failure: failureNoticeOf };

export const useGroupPrintLogosQuery = (
  groupId: number | null,
  enabled: boolean,
): UseQueryResult<PrintLogos, Error> =>
  useQuery({
    queryKey: queryKeys.groupPrintLogos(groupId),
    queryFn: () =>
      withFreshAccessToken((accessToken) => requestGroupPrintLogos(groupId, accessToken)),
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

export const useGroupPrintLogoCreation = (): UseMutationResult<
  CreatedPrintLogo,
  Error,
  GroupPrintLogoBody
> =>
  useApiMutation({
    request: requestGroupPrintLogoCreation,
    changes: PRINT_LOGO_CHANGES,
    notice: FAILURE,
  });

export const useGroupPrintLogoHiding = (): UseMutationResult<void, Error, GroupPrintLogoRef> =>
  useApiMutation({
    request: requestGroupPrintLogoHiding,
    changes: PRINT_LOGO_CHANGES,
    notice: { ...FAILURE, success: () => LOGO_HIDDEN_NOTICE },
  });
