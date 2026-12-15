import { useClothingLinesHandOut, useManagedClothingOrderQuery } from '../api';
import { handOutBatchesOf } from '../hand-out-queue';
import type { ManagedClothingOrder } from '../schemas';
import { useTickedLines } from './use-ticked-lines';

export interface OrderPane {
  order: ManagedClothingOrder | null;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  ticked: ReadonlySet<number>;
  toggle: (clothingOrderLineId: number, checked: boolean) => void;
  tickedCount: number;
  handingOut: boolean;
  handOut: () => void;
}

export const useOrderPane = (clothingOrderId: number): OrderPane => {
  const query = useManagedClothingOrderQuery(clothingOrderId);
  const handOutLines = useClothingLinesHandOut();
  const { ticked, toggle, untick } = useTickedLines();
  const order = query.data?.order;
  const batch = order === undefined ? undefined : handOutBatchesOf([order], ticked)[0];

  return {
    order: order ?? null,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    ticked,
    toggle,
    tickedCount: batch?.clothingOrderLineIds.length ?? 0,
    handingOut: handOutLines.isPending,
    handOut: () => {
      if (batch !== undefined) {
        handOutLines.mutate(batch, {
          onSuccess: () => {
            untick(batch.clothingOrderLineIds);
          },
        });
      }
    },
  };
};
