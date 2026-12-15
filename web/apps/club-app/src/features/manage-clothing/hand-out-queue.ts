import type { ClothingPerson, ManagedClothingOrder, ManagedClothingOrderLine } from './schemas';

export interface QueuePerson {
  key: string;
  person: ClothingPerson | null;
  orders: readonly ManagedClothingOrder[];
  readyCount: number;
  owedCents: number;
}

export interface HandOutBatch {
  clothingOrderId: number;
  clothingOrderLineIds: readonly number[];
}

export const canHandOut = (line: ManagedClothingOrderLine): boolean =>
  line.state === 'open' && line.isReady;

export const onlyOwesMoney = (order: ManagedClothingOrder): boolean =>
  order.owedCents > 0 && order.lines.every((line) => line.state !== 'open');

export const canCancel = (line: ManagedClothingOrderLine): boolean => line.state === 'open';

const LINE_RANKS = { ready: 0, open: 1, handedOut: 2, cancelled: 3 } as const;

const rankOf = (line: ManagedClothingOrderLine): number =>
  canHandOut(line) ? LINE_RANKS.ready : LINE_RANKS[line.state];

export const linesInQueueOrder = (
  lines: readonly ManagedClothingOrderLine[],
): ManagedClothingOrderLine[] => [...lines].sort((first, second) => rankOf(first) - rankOf(second));

const readyCountOf = (order: ManagedClothingOrder): number => order.lines.filter(canHandOut).length;

const personKeyOf = (order: ManagedClothingOrder): string =>
  order.person === null ? `order:${order.clothingOrderId}` : `person:${order.person.personId}`;

export const handOutQueueOf = (orders: readonly ManagedClothingOrder[]): QueuePerson[] => {
  const byKey = new Map<string, QueuePerson>();

  for (const order of orders) {
    const key = personKeyOf(order);
    const known = byKey.get(key);
    byKey.set(key, {
      key,
      person: order.person,
      orders: [...(known?.orders ?? []), order],
      readyCount: (known?.readyCount ?? 0) + readyCountOf(order),
      owedCents: (known?.owedCents ?? 0) + Math.max(order.owedCents, 0),
    });
  }

  const persons = [...byKey.values()];

  return [
    ...persons.filter((person) => person.readyCount > 0),
    ...persons.filter((person) => person.readyCount === 0),
  ];
};

export const handOutBatchesOf = (
  orders: readonly ManagedClothingOrder[],
  ticked: ReadonlySet<number>,
): HandOutBatch[] =>
  orders.flatMap((order) => {
    const clothingOrderLineIds = order.lines
      .filter((line) => canHandOut(line) && ticked.has(line.clothingOrderLineId))
      .map((line) => line.clothingOrderLineId);

    return clothingOrderLineIds.length === 0
      ? []
      : [{ clothingOrderId: order.clothingOrderId, clothingOrderLineIds }];
  });
