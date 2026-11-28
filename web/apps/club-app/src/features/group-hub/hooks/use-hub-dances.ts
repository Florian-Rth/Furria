import { useGroupDancesQuery } from '../api';
import { toHubDancesErrorMessage } from '../group-hub-messages';
import type { GroupDances } from '../schemas';

export interface HubDancesView {
  dances: GroupDances | null;
  errorMessage: string | null;
  retry: () => void;
}

export const useHubDances = (groupId: number): HubDancesView => {
  const query = useGroupDancesQuery(groupId);
  const dances = query.data ?? null;

  return {
    dances,
    errorMessage: dances === null ? toHubDancesErrorMessage(query.error) : null,
    retry: () => {
      void query.refetch();
    },
  };
};
