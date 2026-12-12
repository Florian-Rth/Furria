import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useState } from 'react';
import { NAME_SHEET_ID } from '../hub-dances-copy';
import { useDanceStart } from './use-dance-start';

export interface NewDanceFlow {
  name: string;
  canCreate: boolean;
  isCreating: boolean;
  start: () => void;
  changeName: (name: string) => void;
  create: () => void;
}

export const useNewDance = (groupId: number, sessionYear: number | null): NewDanceFlow => {
  const sheets = useKkSheetCommands();
  const start = useDanceStart(groupId, sessionYear);
  const [name, setName] = useState('');
  const trimmed = name.trim();
  const canCreate = trimmed !== '' && !start.isCreating;

  return {
    name,
    canCreate,
    isCreating: start.isCreating,
    start: () => {
      setName('');
      sheets.open(NAME_SHEET_ID);
    },
    changeName: setName,
    create: () => {
      if (canCreate) {
        start.create(trimmed);
      }
    },
  };
};
