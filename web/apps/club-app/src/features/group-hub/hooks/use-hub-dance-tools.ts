import { useActMutations } from '@/features/running-order/api';
import { usePlansRunningOrder } from '@/features/running-order/hooks/use-plans-running-order';
import { useGroupDancesQuery } from '../api';
import type { GroupDance } from '../schemas';
import type { DanceRename } from './use-dance-rename';
import { useDanceRename } from './use-dance-rename';
import type { NewDanceFlow } from './use-new-dance';
import { useNewDance } from './use-new-dance';

export interface HubDanceTools {
  dances: readonly GroupDance[];
  sessionYear: number | null;
  newDance: NewDanceFlow;
  rename: DanceRename;
  archivingActId: number | null;
  toggleArchived: (dance: GroupDance) => void;
}

export const useHubDanceTools = (groupId: number): HubDanceTools => {
  const query = useGroupDancesQuery(groupId);
  const plans = usePlansRunningOrder();
  const mutations = useActMutations();
  const sessionYear = query.data?.relevantSessionYear ?? null;
  const newDance = useNewDance(groupId, sessionYear);
  const rename = useDanceRename(mutations.update);
  const dances = query.data === undefined ? [] : [...query.data.current, ...query.data.earlier];
  const archiving = mutations.archive.isPending ? mutations.archive.variables : undefined;

  return {
    dances,
    sessionYear,
    newDance,
    rename,
    archivingActId: archiving?.actId ?? null,
    toggleArchived: (dance) => {
      mutations.archive.mutate({
        actId: dance.actId,
        name: dance.name,
        archived: !dance.archived,
        offersWithdrawal: !dance.archived && plans,
      });
    },
  };
};
