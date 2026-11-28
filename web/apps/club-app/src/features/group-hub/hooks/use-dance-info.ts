import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useState } from 'react';
import { INFO_SHEET_ID } from '../hub-dances-copy';
import type { GroupDance } from '../schemas';

export interface DanceInfo {
  dance: GroupDance | null;
  show: (dance: GroupDance | null) => void;
}

export const useDanceInfo = (): DanceInfo => {
  const sheets = useKkSheetCommands();
  const [dance, setDance] = useState<GroupDance | null>(null);

  return {
    dance,
    show: (shown) => {
      setDance(shown);
      sheets.open(INFO_SHEET_ID);
    },
  };
};
