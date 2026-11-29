import type { SpotHolders } from '@furria/studio/studio-spots';
import type { KkNoticeRequest } from '@furria/ui/KkNotice';
import type { UseMutationResult } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import type { ActStudioResponse } from '@/features/acts/schemas';
import { useApiMutation } from '@/lib/api/api-mutation';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import { requestPracticePosition, requestSpotHolders } from './requests';
import { UNDO_LABEL, UNDONE_MESSAGE } from './settings-copy';

export interface SpotHolding {
  actId: number;
  holderIds: SpotHolders;
  message: string;
  undoHolderIds: SpotHolders | null;
}

export const useSpotHolding = (): UseMutationResult<void, Error, SpotHolding> => {
  const holding = useApiMutation({
    request: ({ actId, holderIds }: SpotHolding, accessToken) =>
      requestSpotHolders(actId, holderIds, accessToken),
    changes: ['actChoreography'],
    notice: {
      success: ({ actId, message, undoHolderIds }: SpotHolding): KkNoticeRequest =>
        undoHolderIds === null
          ? { tone: 'success', message }
          : {
              tone: 'success',
              message,
              actions: [
                {
                  id: 'undo',
                  label: UNDO_LABEL,
                  onSelect: () => {
                    holding.mutate({
                      actId,
                      holderIds: undoHolderIds,
                      message: UNDONE_MESSAGE,
                      undoHolderIds: null,
                    });
                  },
                },
              ],
            },
      failure: toWriteErrorMessage,
    },
  });

  return holding;
};

const withPracticeStep =
  (stepId: number) =>
  (current: ActStudioResponse | undefined): ActStudioResponse | undefined =>
    current === undefined
      ? current
      : { ...current, viewer: { ...current.viewer, practiceStepId: stepId } };

export const usePracticePosition = (
  actId: number | null,
  viewerId: number | null,
): ((stepId: number) => void) => {
  const queryClient = useQueryClient();
  const saving = useApiMutation({
    request: (stepId: number, accessToken) =>
      actId === null ? Promise.resolve() : requestPracticePosition(actId, stepId, accessToken),
    changes: [],
  });

  return (stepId: number): void => {
    if (viewerId === null) {
      return;
    }
    const queryKey = queryKeys.actStudio(actId);
    void queryClient.cancelQueries({ queryKey }, { revert: false });
    queryClient.setQueryData<ActStudioResponse>(queryKey, withPracticeStep(stepId));
    saving.mutate(stepId);
  };
};
