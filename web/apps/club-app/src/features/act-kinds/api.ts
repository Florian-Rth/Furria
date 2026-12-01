import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import {
  toActKindArchivedMessage,
  toActKindCreatedMessage,
  toActKindRestoredMessage,
  toActKindSavedMessage,
} from './act-kinds-copy';
import {
  requestActKindArchival,
  requestActKindCreation,
  requestActKindRestoration,
  requestActKinds,
  requestActKindUpdate,
} from './requests';
import type { ActKindForm, ActKindsResponse, CreatedActKind } from './schemas';

export interface ActKindUpdateInput {
  actKindId: number;
  form: ActKindForm;
}

export interface ActKindNameInput {
  actKindId: number;
  name: string;
}

export const useActKindsQuery = (isKnown = true): UseQueryResult<ActKindsResponse, Error> =>
  useQuery({
    queryKey: queryKeys.actKinds,
    queryFn: isKnown ? () => withFreshAccessToken(requestActKinds) : skipToken,
  });

export const useCreateActKindMutation = (): UseMutationResult<CreatedActKind, Error, ActKindForm> =>
  useApiMutation({
    request: requestActKindCreation,
    changes: ['actKind'],
    notice: { success: (form) => toActKindCreatedMessage(form.name) },
  });

export const useUpdateActKindMutation = (): UseMutationResult<void, Error, ActKindUpdateInput> =>
  useApiMutation({
    request: ({ actKindId, form }: ActKindUpdateInput, accessToken) =>
      requestActKindUpdate(actKindId, form, accessToken),
    changes: ['actKind', 'act', 'runningOrder'],
    notice: { success: ({ form }) => toActKindSavedMessage(form.name) },
  });

export const useArchiveActKindMutation = (): UseMutationResult<void, Error, ActKindNameInput> =>
  useApiMutation({
    request: ({ actKindId }: ActKindNameInput, accessToken) =>
      requestActKindArchival(actKindId, accessToken),
    changes: ['actKind', 'act', 'runningOrder'],
    notice: { success: ({ name }) => toActKindArchivedMessage(name) },
  });

export const useRestoreActKindMutation = (): UseMutationResult<void, Error, ActKindNameInput> =>
  useApiMutation({
    request: ({ actKindId }: ActKindNameInput, accessToken) =>
      requestActKindRestoration(actKindId, accessToken),
    changes: ['actKind', 'act', 'runningOrder'],
    notice: {
      success: ({ name }) => toActKindRestoredMessage(name),
      failure: toWriteErrorMessage,
    },
  });
