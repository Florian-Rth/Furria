import { formatEuroCents } from '@/lib/money';
import { useMyClothingOrdersQuery } from '../api';
import { formatDay, orderHeading, orderMetaLine, owedLine } from '../clothing-copy';
import type { ClothingOrderStatus } from '../clothing-enums';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf } from '../clothing-load';
import { orderThumbsOf, unitsOf } from '../order-view';
import type { MyClothingLoan, MyClothingOrderLine } from '../schemas';

export interface ClothingOrderRow {
  clothingOrderId: number;
  heading: string;
  status: ClothingOrderStatus;
  thumbs: readonly MyClothingOrderLine[];
  meta: string;
  owed: string | null;
}

export interface ClothingOrdersPage {
  load: ClothingLoad;
  orders: readonly ClothingOrderRow[];
  loans: readonly MyClothingLoan[];
}

const NO_LOANS: readonly MyClothingLoan[] = [];

export const useClothingOrdersPage = (): ClothingOrdersPage => {
  const query = useMyClothingOrdersQuery();
  const orders = [...(query.data?.orders ?? [])].sort((left, right) =>
    right.placedAt.localeCompare(left.placedAt),
  );

  return {
    load: clothingLoadOf(query),
    orders: orders.map((order) => ({
      clothingOrderId: order.clothingOrderId,
      heading: orderHeading(order.clothingOrderId),
      status: order.status,
      thumbs: orderThumbsOf(order.lines),
      meta: orderMetaLine(
        formatDay(order.placedAt),
        unitsOf(order.lines),
        order.status === 'cancelled' ? null : formatEuroCents(order.totalCents),
      ),
      owed: order.owedCents > 0 ? owedLine(formatEuroCents(order.owedCents)) : null,
    })),
    loans: query.data?.myLoans ?? NO_LOANS,
  };
};
