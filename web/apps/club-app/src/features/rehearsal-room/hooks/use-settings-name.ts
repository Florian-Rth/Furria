import { useKkSheetCommands } from '@furria/ui/sheet-store';
import type { UseMutationResult } from '@tanstack/react-query';
import { useState } from 'react';
import { draftOfAct, nameIssueOf } from '@/features/acts/act-editor';
import type { ActUpdateInput } from '@/features/running-order/api';
import type { CatalogueAct } from '@/features/running-order/schemas';
import { NAME_SHEET_ID } from '../settings-copy';

export interface SettingsName {
  draft: string;
  canSave: boolean;
  busy: boolean;
  start: () => void;
  rename: (name: string) => void;
  save: () => void;
}

export const useSettingsName = (
  act: CatalogueAct | null,
  update: UseMutationResult<void, Error, ActUpdateInput>,
): SettingsName => {
  const sheets = useKkSheetCommands();
  const [draft, setDraft] = useState('');
  const trimmed = draft.trim();
  const valid = act !== null && trimmed !== act.name && nameIssueOf(draft) === null;

  return {
    draft,
    canSave: valid && !update.isPending,
    busy: update.isPending,
    start: () => {
      setDraft(act?.name ?? '');
      sheets.open(NAME_SHEET_ID);
    },
    rename: setDraft,
    save: () => {
      if (act === null || !valid) {
        return;
      }
      update.mutate(
        { actId: act.actId, form: { ...draftOfAct(act), name: trimmed } },
        {
          onSuccess: () => {
            sheets.close();
          },
        },
      );
    },
  };
};
