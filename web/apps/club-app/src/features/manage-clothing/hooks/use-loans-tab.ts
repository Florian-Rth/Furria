import type { KkFilterOption } from '@furria/ui/filter-chip-entries';
import type { KkSelectOption } from '@furria/ui/KkSelectField';
import { useGroupsQuery } from '@/features/groups/api';
import { useManagedClothingLoansQuery } from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { ALL_GROUPS, ALL_LOANS, TAKE_BACK_FILTER } from '../clothing-hub-copy';
import type { ManagedClothingLoan } from '../schemas';

const ALL_ID = 'all';
const TAKE_BACK_ID = 'takeBack';

const FLAG_OPTIONS: readonly KkFilterOption[] = [
  { id: ALL_ID, label: ALL_LOANS },
  { id: TAKE_BACK_ID, label: TAKE_BACK_FILTER },
];

export interface LoansTab {
  groupOptions: readonly KkSelectOption[];
  groupValue: string;
  chooseGroup: (value: string) => void;
  flagOptions: readonly KkFilterOption[];
  flagValue: string;
  chooseFlag: (id: string) => void;
  loans: readonly ManagedClothingLoan[] | null;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  loadMore: () => void;
}

export const useLoansTab = (): LoansTab => {
  const hub = useClothingHubContext();
  const groupsQuery = useGroupsQuery(hub.allowed);
  const query = useManagedClothingLoansQuery(hub.loanGroupId, hub.toTakeBack, hub.allowed);
  const groups = groupsQuery.data?.groups ?? [];

  return {
    groupOptions: [
      { value: ALL_ID, label: ALL_GROUPS },
      ...groups.map((group) => ({ value: String(group.groupId), label: group.name })),
    ],
    groupValue: hub.loanGroupId === null ? ALL_ID : String(hub.loanGroupId),
    chooseGroup: (value) => {
      hub.chooseLoanGroup(value === ALL_ID ? null : Number(value));
    },
    flagOptions: FLAG_OPTIONS,
    flagValue: hub.toTakeBack ? TAKE_BACK_ID : ALL_ID,
    chooseFlag: (id) => {
      if ((id === TAKE_BACK_ID) !== hub.toTakeBack) {
        hub.toggleToTakeBack();
      }
    },
    loans: query.data === undefined ? null : query.data.pages.flatMap((page) => page.loans),
    error: query.data === undefined ? query.error : null,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    hasMore: query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    loadMore: () => {
      void query.fetchNextPage();
    },
  };
};
