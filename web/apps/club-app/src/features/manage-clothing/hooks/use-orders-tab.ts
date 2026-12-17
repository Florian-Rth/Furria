import { useKkNotice } from '@furria/ui/KkNotice';
import { useState } from 'react';
import {
  useClothingQueueHandOut,
  useManagedClothingHistoryQuery,
  useManagedClothingQueueQuery,
} from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { HANDED_OUT_NOTICE } from '../clothing-hub-copy';
import type { QueuePerson } from '../hand-out-queue';
import { handOutBatchesOf } from '../hand-out-queue';
import { isPagedOrderFilter } from '../requests';
import type { ClothingOrderFilter, ManagedClothingOrder } from '../schemas';
import { useQueueOrder } from './use-queue-order';
import { useTickedLines } from './use-ticked-lines';

const NO_ORDERS: readonly ManagedClothingOrder[] = [];

export type OrdersTabState =
  | { kind: 'loading' }
  | { kind: 'failed'; error: Error }
  | { kind: 'queue'; persons: readonly QueuePerson[] }
  | { kind: 'list'; orders: readonly ManagedClothingOrder[] };

const QUEUE_FILTERS: ReadonlySet<ClothingOrderFilter> = new Set(['open', 'ready']);

export interface OrdersTab {
  filter: ClothingOrderFilter;
  chooseFilter: (filter: ClothingOrderFilter) => void;
  state: OrdersTabState;
  isEmpty: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  loadMore: () => void;
  retrying: boolean;
  retry: () => void;
  ticked: ReadonlySet<number>;
  toggle: (clothingOrderLineId: number, checked: boolean) => void;
  handingOut: string | null;
  handOut: (person: QueuePerson) => void;
}

export const useOrdersTab = (): OrdersTab => {
  const hub = useClothingHubContext();
  const filter = hub.orderFilter;
  const paged = isPagedOrderFilter(filter);
  const queue = useManagedClothingQueueQuery(filter, hub.allowed && !paged);
  const history = useManagedClothingHistoryQuery(filter, hub.allowed && paged);
  const query = paged ? history : queue;
  const handOutLines = useClothingQueueHandOut();
  const raiseNotice = useKkNotice();
  const { ticked, toggle, untick } = useTickedLines();
  const [handingOut, setHandingOut] = useState<string | null>(null);
  const orders =
    (paged ? history.data?.pages.flatMap((page) => page.orders) : queue.data?.orders) ?? NO_ORDERS;

  const persons = useQueueOrder(filter, orders);

  const stateOf = (): OrdersTabState => {
    if (query.data === undefined) {
      return query.error === null ? { kind: 'loading' } : { kind: 'failed', error: query.error };
    }

    return QUEUE_FILTERS.has(filter) ? { kind: 'queue', persons } : { kind: 'list', orders };
  };

  const handOut = (person: QueuePerson): void => {
    const batches = handOutBatchesOf(person.orders, ticked);

    if (batches.length === 0 || handingOut !== null) {
      return;
    }

    setHandingOut(person.key);
    const sendAll = batches.reduce<Promise<void>>(
      (previous, batch) =>
        previous
          .then(() => handOutLines.mutateAsync(batch))
          .then(() => {
            untick(batch.clothingOrderLineIds);
          }),
      Promise.resolve(),
    );
    void sendAll.then(
      () => {
        setHandingOut(null);
        raiseNotice({ tone: 'success', message: HANDED_OUT_NOTICE });
      },
      () => {
        setHandingOut(null);
      },
    );
  };

  return {
    filter,
    chooseFilter: hub.chooseOrderFilter,
    state: stateOf(),
    isEmpty: query.data !== undefined && orders.length === 0,
    hasMore: paged && history.hasNextPage,
    loadingMore: history.isFetchingNextPage,
    loadMore: () => {
      void history.fetchNextPage();
    },
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    ticked,
    toggle,
    handingOut,
    handOut,
  };
};
