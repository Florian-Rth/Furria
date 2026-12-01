import { spotHoldersOf } from '@furria/studio/studio-spots';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import type { UseMutationResult } from '@tanstack/react-query';
import { useState } from 'react';
import type { ActStudioResponse } from '@/features/acts/schemas';
import type { SpotCandidate } from '@/features/group-hub/dance-spots';
import { spotCandidatesOf, toggledHolderOf } from '@/features/group-hub/dance-spots';
import type { SpotHolding } from '../api';
import { SPREAD_DONE, SPREAD_SHEET_ID, spreadActionOf } from '../settings-copy';

const NO_HOLDERS: readonly number[] = [];
const NO_CANDIDATES: readonly SpotCandidate[] = [];

export interface SettingsSpread {
  candidates: readonly SpotCandidate[];
  holderIds: readonly number[];
  actionLabel: string;
  canCommit: boolean;
  busy: boolean;
  start: () => void;
  toggle: (personId: number) => void;
  commit: () => void;
}

export const useSettingsSpread = (
  data: ActStudioResponse | undefined,
  holding: UseMutationResult<void, Error, SpotHolding>,
): SettingsSpread => {
  const sheets = useKkSheetCommands();
  const [holderIds, setHolderIds] = useState<readonly number[]>(NO_HOLDERS);
  const studio = data?.studio ?? null;

  return {
    candidates: data === undefined ? NO_CANDIDATES : spotCandidatesOf(data.act.cast),
    holderIds,
    actionLabel: spreadActionOf(holderIds.length),
    canCommit: holderIds.length > 0 && !holding.isPending,
    busy: holding.isPending,
    start: () => {
      setHolderIds(NO_HOLDERS);
      sheets.open(SPREAD_SHEET_ID);
    },
    toggle: (personId) => {
      setHolderIds((current) => toggledHolderOf(current, personId));
    },
    commit: () => {
      if (data === undefined || studio === null || holderIds.length === 0) {
        return;
      }
      holding.mutate(
        {
          actId: data.act.actId,
          holderIds,
          message: SPREAD_DONE,
          undoHolderIds: spotHoldersOf(studio.spots),
        },
        {
          onSuccess: () => {
            sheets.close();
          },
        },
      );
    },
  };
};
