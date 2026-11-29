import type { SongSettings } from '@furria/studio/studio-document';
import type { StudioSongSplit } from '@furria/studio/studio-screen';
import type { SpotHolders } from '@furria/studio/studio-spots';
import type { KkNoticeRequest } from '@furria/ui/KkNotice';
import type { UseMutationResult } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { useStudioWriteFailure } from '@/features/act-studio/hooks/use-studio-write-failure';
import {
  requestSongOrder,
  requestSongRemoval,
  requestSongSettings,
  requestSongSplit,
} from '@/features/act-studio/requests';
import type { SplitSong } from '@/features/act-studio/schemas';
import { throughStudioEditor } from '@/features/act-studio/studio-editor-store';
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

export interface SongCutWrite {
  songId: number;
  settings: SongSettings;
}

export interface SongUnsplit {
  firstSongId: number;
  firstSettings: SongSettings;
  secondSongId: number;
}

export interface SongWrites {
  cut: UseMutationResult<void, Error, SongCutWrite>;
  split: UseMutationResult<SplitSong, Error, StudioSongSplit>;
  unsplit: UseMutationResult<void, Error, SongUnsplit>;
  order: UseMutationResult<void, Error, readonly number[]>;
}

const SONG_CHANGES = ['actMusic'] as const;

export const useSongWrites = (actId: number): SongWrites => {
  const key = ['actSongs', actId];
  const notice = useStudioWriteFailure(actId);

  const cut = useApiMutation({
    request: ({ songId, settings }: SongCutWrite, accessToken) =>
      throughStudioEditor(actId, () => requestSongSettings(actId, songId, settings, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const split = useApiMutation({
    request: (input: StudioSongSplit, accessToken) =>
      throughStudioEditor(actId, () => requestSongSplit(actId, input, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const unsplit = useApiMutation({
    request: ({ firstSongId, firstSettings, secondSongId }: SongUnsplit, accessToken) =>
      throughStudioEditor(actId, async () => {
        await requestSongRemoval(actId, secondSongId, accessToken);
        await requestSongSettings(actId, firstSongId, firstSettings, accessToken);
      }),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const order = useApiMutation({
    request: (songIds: readonly number[], accessToken) =>
      throughStudioEditor(actId, () => requestSongOrder(actId, songIds, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });

  return { cut, split, unsplit, order };
};
