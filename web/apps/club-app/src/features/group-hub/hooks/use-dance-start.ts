import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useNavigate } from '@tanstack/react-router';
import { ACT_EDIT_PATH } from '@/features/acts/act-screens';
import { useDanceCreation } from '../api';

export interface DanceStart {
  isCreating: boolean;
  create: (name: string) => void;
}

const NO_SPOT_HOLDERS: number[] = [];

export const useDanceStart = (groupId: number, sessionYear: number | null): DanceStart => {
  const sheets = useKkSheetCommands();
  const navigate = useNavigate();
  const creation = useDanceCreation();

  return {
    isCreating: creation.isPending,
    create: (name) => {
      creation.mutate(
        {
          name,
          groupId,
          actKindId: null,
          sessionYear,
          wishes: [],
          spotHolderIds: NO_SPOT_HOLDERS,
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
    },
  };
};
