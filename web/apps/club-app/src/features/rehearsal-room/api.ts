import type { SongReturn } from '@furria/studio/song-return';
import { songOrderOf } from '@furria/studio/song-return';
import type { ReturnSlot, StepReturn } from '@furria/studio/step-return';
import type { SongSettings } from '@furria/studio/studio-document';
import type { SongSplitInput } from '@furria/studio/studio-music';
import type { VideoAlignment } from '@furria/studio/studio-schemas';
import type { SpotHolders } from '@furria/studio/studio-spots';
import type { KkNoticeRequest } from '@furria/ui/KkNotice';
import type { UseMutationResult } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { useStudioWriteFailure } from '@/features/act-studio/hooks/use-studio-write-failure';
import {
  requestSongAdd,
  requestSongName,
  requestSongOrder,
  requestSongRemoval,
  requestSongSettings,
  requestSongSplit,
  requestVideoAdd,
  requestVideoAlignment,
  requestVideoPreference,
} from '@/features/act-studio/requests';
import type { AddedVideo, SplitSong } from '@/features/act-studio/schemas';
import { throughStudioEditor } from '@/features/act-studio/studio-editor-store';
import type { ActStudioResponse } from '@/features/acts/schemas';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import { MATCH_TIMED_OUT } from './edit-copy';
import type { SongReplacing } from './requests';
import {
  requestPracticePosition,
  requestReplacementUndo,
  requestSongMatch,
  requestSongReplacement,
  requestSpotHolders,
  requestStepRemoval,
  requestStepRemovalUndo,
  requestVideoTakeOut,
  requestVideoTakeOutUndo,
} from './requests';
import type { ReplacedSong, SongMatch, StepRemoval, VideoRemoval } from './schemas';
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

export interface SongAdding {
  mediaItemIds: readonly number[];
  beforeSongId: number | null;
}

export interface SongNameWrite {
  songId: number;
  name: string | null;
}

export interface SongWrites {
  cut: UseMutationResult<void, Error, SongCutWrite>;
  rename: UseMutationResult<void, Error, SongNameWrite>;
  split: UseMutationResult<SplitSong, Error, SongSplitInput>;
  unsplit: UseMutationResult<void, Error, SongUnsplit>;
  order: UseMutationResult<void, Error, readonly number[]>;
  add: UseMutationResult<number[], Error, SongAdding>;
  remove: UseMutationResult<void, Error, readonly number[]>;
  bringBack: UseMutationResult<void, Error, SongReturn>;
  replace: UseMutationResult<ReplacedSong, Error, SongReplacing>;
  unreplace: UseMutationResult<void, Error, number>;
}

const SONG_CHANGES = ['actMusic'] as const;
const MATCH_POLL_MS = 3_000;
const MATCH_ATTEMPTS_MOST = 200;

const songOrderInCacheOf = (response: ActStudioResponse | undefined): number[] =>
  [...(response?.studio?.songs ?? [])]
    .sort((left, right) => left.position - right.position)
    .map((song) => song.songId);

const insertedOrderOf = (
  order: readonly number[],
  beforeSongId: number,
  added: readonly number[],
): number[] | null => {
  const index = order.indexOf(beforeSongId);

  return index < 0 ? null : [...order.slice(0, index), ...added, ...order.slice(index)];
};

const addedSongsOf = async (
  actId: number,
  mediaItemIds: readonly number[],
  accessToken: string,
): Promise<number[]> => {
  const added: number[] = [];
  for (const mediaItemId of mediaItemIds) {
    const { songId } = await requestSongAdd(actId, mediaItemId, accessToken);
    added.push(songId);
  }

  return added;
};

const removeSongs = async (
  actId: number,
  songIds: readonly number[],
  accessToken: string,
): Promise<void> => {
  for (const songId of songIds) {
    await requestSongRemoval(actId, songId, accessToken);
  }
};

const returnedSongOf = async (
  actId: number,
  plan: SongReturn,
  accessToken: string,
): Promise<number> => {
  if (plan.kind === 'add') {
    const { songId } = await requestSongAdd(actId, plan.mediaItemId, accessToken);
    await requestSongSettings(actId, songId, plan.settings, accessToken);

    return songId;
  }

  const { siblingId } = plan;
  await requestSongSettings(actId, siblingId, plan.widened, accessToken);
  const { songId } = await requestSongSplit(
    actId,
    { songId: siblingId, atSeconds: plan.atSeconds },
    accessToken,
  );
  await requestSongSettings(actId, siblingId, plan.headSettings, accessToken);
  await requestSongSettings(actId, songId, plan.tailSettings, accessToken);

  return songId;
};

const pause = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });

export const readySongMatchOf = async (
  actId: number,
  songId: number,
  mediaItemId: number,
  isWanted: () => boolean,
): Promise<SongMatch | null> => {
  for (let attempt = 0; attempt < MATCH_ATTEMPTS_MOST; attempt += 1) {
    if (!isWanted()) {
      return null;
    }
    const match = await withFreshAccessToken((accessToken) =>
      requestSongMatch(actId, songId, mediaItemId, accessToken),
    );
    if (!match.developing) {
      return match;
    }
    await pause(MATCH_POLL_MS);
  }

  throw new Error(MATCH_TIMED_OUT);
};

export const useSongWrites = (actId: number): SongWrites => {
  const queryClient = useQueryClient();
  const key = ['actSongs', actId];
  const notice = useStudioWriteFailure(actId);

  const cut = useApiMutation({
    request: ({ songId, settings }: SongCutWrite, accessToken) =>
      throughStudioEditor(actId, () => requestSongSettings(actId, songId, settings, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const rename = useApiMutation({
    request: ({ songId, name }: SongNameWrite, accessToken) =>
      throughStudioEditor(actId, () => requestSongName(actId, songId, name, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const split = useApiMutation({
    request: (input: SongSplitInput, accessToken) =>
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
  const add = useApiMutation({
    request: ({ mediaItemIds, beforeSongId }: SongAdding, accessToken) =>
      throughStudioEditor(actId, async () => {
        const before = songOrderInCacheOf(
          queryClient.getQueryData<ActStudioResponse>(queryKeys.actStudio(actId)),
        );
        const added = await addedSongsOf(actId, mediaItemIds, accessToken);
        const order = beforeSongId === null ? null : insertedOrderOf(before, beforeSongId, added);
        if (order !== null) {
          await requestSongOrder(actId, order, accessToken);
        }

        return added;
      }),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const remove = useApiMutation({
    request: (songIds: readonly number[], accessToken) =>
      throughStudioEditor(actId, () => removeSongs(actId, songIds, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const bringBack = useApiMutation({
    request: (plan: SongReturn, accessToken) =>
      throughStudioEditor(actId, async () => {
        const songId = await returnedSongOf(actId, plan, accessToken);
        await requestSongOrder(actId, songOrderOf(plan.slots, songId), accessToken);
      }),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const replace = useApiMutation({
    request: (replacing: SongReplacing, accessToken) =>
      throughStudioEditor(actId, () => requestSongReplacement(actId, replacing, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const unreplace = useApiMutation({
    request: (songId: number, accessToken) =>
      throughStudioEditor(actId, () => requestReplacementUndo(actId, songId, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });

  return { cut, rename, split, unsplit, order, add, remove, bringBack, replace, unreplace };
};

export const useSpotWrites = (actId: number): UseMutationResult<void, Error, SpotHolders> => {
  const notice = useStudioWriteFailure(actId);

  return useApiMutation({
    request: (holderIds: SpotHolders, accessToken) =>
      throughStudioEditor(actId, () => requestSpotHolders(actId, holderIds, accessToken)),
    changes: ['actChoreography'],
    notice,
    key: ['actSpots', actId],
  });
};

export interface StepsBroughtBack {
  added: readonly number[];
  cuts: readonly SongCutWrite[];
}

export interface LooseStepWrites {
  bringBack: UseMutationResult<number[], Error, StepReturn>;
  unbringBack: UseMutationResult<void, Error, StepsBroughtBack>;
  remove: UseMutationResult<StepRemoval, Error, readonly number[]>;
  restore: UseMutationResult<void, Error, number>;
}

const returnOrderOf = (
  slots: readonly ReturnSlot[],
  added: ReadonlyMap<number, number>,
): number[] =>
  slots.flatMap((slot) => {
    if (slot.kind === 'kept') {
      return [slot.songId];
    }
    const songId = added.get(slot.mediaItemId);

    return songId === undefined ? [] : [songId];
  });

const stepsReturnedOf = async (
  actId: number,
  plan: StepReturn,
  accessToken: string,
): Promise<number[]> => {
  const added = new Map<number, number>();
  for (const { mediaItemId, settings } of plan.add) {
    const { songId } = await requestSongAdd(actId, mediaItemId, accessToken);
    await requestSongSettings(actId, songId, settings, accessToken);
    added.set(mediaItemId, songId);
  }
  for (const { songId, settings } of plan.widen) {
    await requestSongSettings(actId, songId, settings, accessToken);
  }
  if (plan.order !== null) {
    await requestSongOrder(actId, returnOrderOf(plan.order, added), accessToken);
  }

  return [...added.values()];
};

const stepsSentBackOf = async (
  actId: number,
  { added, cuts }: StepsBroughtBack,
  accessToken: string,
): Promise<void> => {
  await removeSongs(actId, added, accessToken);
  for (const { songId, settings } of cuts) {
    await requestSongSettings(actId, songId, settings, accessToken);
  }
};

const STEP_CHANGES = ['actSteps'] as const;

export const useLooseStepWrites = (actId: number): LooseStepWrites => {
  const key = ['actSongs', actId];
  const notice = useStudioWriteFailure(actId);

  const bringBack = useApiMutation({
    request: (plan: StepReturn, accessToken) =>
      throughStudioEditor(actId, () => stepsReturnedOf(actId, plan, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const unbringBack = useApiMutation({
    request: (broughtBack: StepsBroughtBack, accessToken) =>
      throughStudioEditor(actId, () => stepsSentBackOf(actId, broughtBack, accessToken)),
    changes: SONG_CHANGES,
    notice,
    key,
  });
  const remove = useApiMutation({
    request: (stepIds: readonly number[], accessToken) =>
      throughStudioEditor(actId, () => requestStepRemoval(actId, stepIds, accessToken)),
    changes: STEP_CHANGES,
    notice,
    key,
  });
  const restore = useApiMutation({
    request: (removalId: number, accessToken) =>
      throughStudioEditor(actId, () => requestStepRemovalUndo(actId, removalId, accessToken)),
    changes: STEP_CHANGES,
    notice,
    key,
  });

  return { bringBack, unbringBack, remove, restore };
};

export interface VideoWrites {
  add: UseMutationResult<AddedVideo, Error, number>;
  align: UseMutationResult<VideoAlignment, Error, number>;
  prefer: UseMutationResult<void, Error, number>;
  remove: UseMutationResult<VideoRemoval, Error, number>;
  restore: UseMutationResult<void, Error, number>;
}

const VIDEO_CHANGES = ['actVideos'] as const;

export const useVideoWrites = (actId: number): VideoWrites => {
  const key = ['actVideos', actId];
  const notice = useStudioWriteFailure(actId);
  const add = useApiMutation({
    request: (mediaItemId: number, accessToken) =>
      throughStudioEditor(actId, () => requestVideoAdd(actId, mediaItemId, accessToken)),
    changes: VIDEO_CHANGES,
    notice,
  });
  const align = useApiMutation({
    request: (videoId: number, accessToken) =>
      throughStudioEditor(actId, () => requestVideoAlignment(actId, videoId, accessToken)),
    changes: VIDEO_CHANGES,
  });
  const prefer = useApiMutation({
    request: (videoId: number, accessToken) =>
      throughStudioEditor(actId, () => requestVideoPreference(actId, videoId, accessToken)),
    changes: VIDEO_CHANGES,
    notice,
    key,
  });
  const remove = useApiMutation({
    request: (videoId: number, accessToken) =>
      throughStudioEditor(actId, () => requestVideoTakeOut(actId, videoId, accessToken)),
    changes: VIDEO_CHANGES,
    notice,
    key,
  });
  const restore = useApiMutation({
    request: (removalId: number, accessToken) =>
      throughStudioEditor(actId, () => requestVideoTakeOutUndo(actId, removalId, accessToken)),
    changes: VIDEO_CHANGES,
    notice,
    key,
  });

  return { add, align, prefer, remove, restore };
};
