import { useGroupDancesQuery } from '../api';
import { toHubDancesErrorMessage } from '../group-hub-messages';
import type { GroupDance, GroupDances } from '../schemas';

export interface HubDancesView {
  dances: GroupDances | null;
  nameOf: (dance: GroupDance) => string;
  errorMessage: string | null;
  retry: () => void;
}

export const useHubDances = (groupId: number, groupName: string): HubDancesView => {
  const query = useGroupDancesQuery(groupId);
  const dances = query.data ?? null;

  const isOnlyDance = dances?.current.length === 1;

  return {
    dances,
    nameOf: (dance) => (isOnlyDance ? groupName : dance.name),
    errorMessage: dances === null ? toHubDancesErrorMessage(query.error) : null,
    retry: () => {
      void query.refetch();
    },
  };
};
