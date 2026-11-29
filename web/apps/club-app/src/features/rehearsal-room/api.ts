import type { SpotHolders } from '@furria/studio/studio-spots';
import type { KkNoticeRequest } from '@furria/ui/KkNotice';
import type { UseMutationResult } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { toWriteErrorMessage } from '@/lib/write-error';
import { requestSpotHolders } from './requests';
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
