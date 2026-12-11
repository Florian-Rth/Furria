import { useKkSheetCommands } from '@furria/ui/sheet-store';
import type { UseMutationResult } from '@tanstack/react-query';
import { useState } from 'react';
import { draftOfAct, nameIssueOf } from '@/features/acts/act-editor';
import { useActStudioQuery } from '@/features/acts/api';
import type { ActUpdateInput } from '@/features/running-order/api';
import { DANCES_SHEET_ID, RENAME_SHEET_ID } from '../hub-dances-copy';
import type { GroupDance } from '../schemas';

export interface DanceRename {
  draft: string;
  canSave: boolean;
  busy: boolean;
  start: (dance: GroupDance) => void;
  changeName: (name: string) => void;
  save: () => void;
}

export const useDanceRename = (
  update: UseMutationResult<void, Error, ActUpdateInput>,
): DanceRename => {
  const sheets = useKkSheetCommands();
  const [target, setTarget] = useState<GroupDance | null>(null);
  const [draft, setDraft] = useState('');
  const studio = useActStudioQuery(target?.actId ?? null);
  const act = studio.isFetching ? null : (studio.data?.act ?? null);
  const trimmed = draft.trim();
  const valid = act !== null && trimmed !== act.name && nameIssueOf(draft) === null;

  return {
    draft,
    canSave: valid && !update.isPending,
    busy: update.isPending,
    start: (dance) => {
      setTarget(dance);
      setDraft(dance.name);
      sheets.open(RENAME_SHEET_ID);
    },
    changeName: setDraft,
    save: () => {
      if (act === null || !valid) {
        return;
      }
      update.mutate(
        { actId: act.actId, form: { ...draftOfAct(act), name: trimmed } },
        {
          onSuccess: () => {
            sheets.open(DANCES_SHEET_ID);
          },
        },
      );
    },
  };
};
