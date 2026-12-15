import type { KkConfirmFact } from '@furria/ui/KkConfirmDialog';
import { useKkNotice } from '@furria/ui/KkNotice';
import { useState } from 'react';
import { formatEuroCents } from '@/lib/money';
import { parsePositiveId } from '@/lib/positive-id';
import { useClothingOrderLineCancel, useMyClothingOrderQuery } from '../api';
import {
  ARTICLE_LABEL,
  CANCELLED_NOTICE,
  formatDay,
  orderHeading,
  VARIANT_LABEL,
  variantLabel,
} from '../clothing-copy';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf } from '../clothing-load';
import type { ClothingLineGroup } from '../order-view';
import { lineGroupsOf } from '../order-view';
import type { MyClothingOrder, MyClothingOrderLine } from '../schemas';

export interface ClothingOrderFacts {
  placedOn: string;
  total: string;
  paid: string;
  owed: string;
  owesCash: boolean;
  hasPaid: boolean;
}

export interface ClothingOrderCancel {
  open: boolean;
  busy: boolean;
  facts: readonly KkConfirmFact[];
  ask: (clothingOrderLineId: number) => void;
  confirm: () => void;
  close: () => void;
}

export interface ClothingOrderPage {
  load: ClothingLoad;
  title: string | null;
  order: MyClothingOrder | null;
  facts: ClothingOrderFacts | null;
  groups: readonly ClothingLineGroup[];
  cancel: ClothingOrderCancel;
}

const factsOf = (order: MyClothingOrder): ClothingOrderFacts => ({
  placedOn: formatDay(order.placedAt),
  total: formatEuroCents(order.totalCents),
  paid: formatEuroCents(order.paidCents),
  owed: formatEuroCents(Math.max(0, order.owedCents)),
  owesCash: order.owedCents > 0,
  hasPaid: order.paidCents > 0,
});

const NO_FACTS: readonly KkConfirmFact[] = [];

const cancelFactsOf = (line: MyClothingOrderLine | undefined): readonly KkConfirmFact[] =>
  line === undefined
    ? NO_FACTS
    : [
        { label: ARTICLE_LABEL, value: line.articleName },
        { label: VARIANT_LABEL, value: variantLabel(line.colourName, line.size) },
      ];

export const useClothingOrderPage = (rawOrderId: string): ClothingOrderPage => {
  const orderId = parsePositiveId(rawOrderId);
  const query = useMyClothingOrderQuery(orderId);
  const cancelLine = useClothingOrderLineCancel();
  const raiseNotice = useKkNotice();
  const [asked, setAsked] = useState<number | null>(null);
  const order = query.data?.order ?? null;

  const close = (): void => setAsked(null);

  const confirm = (): void => {
    if (asked === null) {
      return;
    }
    cancelLine.mutate(asked, {
      onSuccess: () => {
        setAsked(null);
        raiseNotice({ tone: 'success', message: CANCELLED_NOTICE });
      },
    });
  };

  return {
    load: clothingLoadOf(query),
    title: orderId === null ? null : orderHeading(orderId),
    order,
    facts: order === null ? null : factsOf(order),
    groups: order === null ? [] : lineGroupsOf(order.lines),
    cancel: {
      open: asked !== null,
      busy: cancelLine.isPending,
      facts: cancelFactsOf(order?.lines.find((line) => line.clothingOrderLineId === asked)),
      ask: setAsked,
      confirm,
      close,
    },
  };
};
