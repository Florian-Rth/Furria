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

export const hasOpenLine = (order: ManagedClothingOrder): boolean =>
  order.lines.some((line) => line.state === 'open');

export const canCancel = (line: ManagedClothingOrderLine): boolean => line.state === 'open';

const readyCountOf = (order: ManagedClothingOrder): number => order.lines.filter(canHandOut).length;

const personKeyOf = (order: ManagedClothingOrder): string =>
  order.person === null ? `order:${order.clothingOrderId}` : `person:${order.person.personId}`;

export const handOutQueueOf = (
  orders: readonly ManagedClothingOrder[],
  heldKeys: readonly string[],
): QueuePerson[] => {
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

  const held = heldKeys.flatMap((key) => byKey.get(key) ?? []);
  const added = [...byKey.values()].filter((person) => !heldKeys.includes(person.key));

  return [...held, ...added];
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
