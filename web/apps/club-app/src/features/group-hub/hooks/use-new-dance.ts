import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { ACT_EDIT_PATH } from '@/features/acts/act-screens';
import { useDanceCreation } from '../api';
import { toggledHolderOf } from '../dance-spots';
import { NAME_SHEET_ID, SPOTS_SHEET_ID } from '../hub-dances-copy';

export interface NewDanceFlow {
  name: string;
  trimmedName: string;
  holderIds: readonly number[];
  canContinue: boolean;
  isCreating: boolean;
  start: () => void;
  rename: (name: string) => void;
  proceed: () => void;
  toggle: (personId: number) => void;
  createWithSpots: () => void;
  createWithoutSpots: () => void;
}

const NO_HOLDERS: readonly number[] = [];

export const useNewDance = (groupId: number, sessionYear: number | null): NewDanceFlow => {
  const sheets = useKkSheetCommands();
  const navigate = useNavigate();
  const creation = useDanceCreation();
  const [name, setName] = useState('');
  const [holderIds, setHolderIds] = useState<readonly number[]>(NO_HOLDERS);
  const trimmed = name.trim();

  const create = (spotHolderIds: readonly number[]): void => {
    creation.mutate(
      {
        name: trimmed,
        groupId,
        actKindId: null,
        sessionYear,
        wishes: [],
        spotHolderIds: [...spotHolderIds],
      },
      {
        onSuccess: (created) => {
          sheets.close();
          void navigate({
            to: ACT_EDIT_PATH,
            params: { actId: String(created.actId) },
            search: { from: 'group', group: groupId },
          });
        },
      },
    );
  };

  return {
    name,
    trimmedName: trimmed,
    holderIds,
    canContinue: trimmed !== '',
    isCreating: creation.isPending,
    start: () => {
      setName('');
      setHolderIds(NO_HOLDERS);
      sheets.open(NAME_SHEET_ID);
    },
    rename: setName,
    proceed: () => {
      if (trimmed !== '') {
        sheets.open(SPOTS_SHEET_ID);
      }
    },
    toggle: (personId) => {
      setHolderIds((current) => toggledHolderOf(current, personId));
    },
    createWithSpots: () => {
      create(holderIds);
    },
    createWithoutSpots: () => {
      create(NO_HOLDERS);
    },
  };
};
