import { describe, expect, it } from 'vitest';
import { handOutBatchesOf, handOutQueueOf } from './hand-out-queue';
import type { ManagedClothingOrder, ManagedClothingOrderLine } from './schemas';

const lineOf = (
  clothingOrderLineId: number,
  state: ManagedClothingOrderLine['state'],
  isReady: boolean,
): ManagedClothingOrderLine => ({
  clothingOrderLineId,
  clothingArticleId: 1,
  articleName: 'Hoodie',
  kind: 'sale',
  silhouette: 'hoodie',
  frontPhoto: null,
  clothingVariantId: 1,
  colourName: 'Schwarz',
  colourHex: '#111111',
  size: 'M',
  unitPriceCents: 4900,
  printPriceCents: 0,
  design: null,
  plotStartedAt: null,
  printedAt: null,
  supply: 'stock',
  state,
  isReady,
  isCancellableByMember: false,
  readyAt: null,
  cancelledAt: null,
  cancelledBy: null,
  handedOutAt: null,
  handedOutBy: null,
});

const orderOf = (
  clothingOrderId: number,
  lines: readonly ManagedClothingOrderLine[],
): ManagedClothingOrder => ({
  clothingOrderId,
  person: { personId: 7, firstName: 'Lena', lastName: 'Hoffmann' },
  placedBy: null,
  placedAt: '2026-12-15T10:00:00+01:00',
  status: 'ordered',
  totalCents: 0,
  paidCents: 0,
  owedCents: 0,
  payments: [],
  lines: [...lines],
});

describe('handOutBatchesOf', () => {
  const orders = [
    orderOf(1, [
      lineOf(11, 'open', true),
      lineOf(12, 'open', false),
      lineOf(13, 'handedOut', true),
    ]),
    orderOf(2, [lineOf(21, 'open', true)]),
    orderOf(3, [lineOf(31, 'open', true)]),
  ];

  it('hands out only ready open lines, one batch per order', () => {
    expect(handOutBatchesOf(orders, new Set([11, 12, 13, 21]))).toEqual([
      { clothingOrderId: 1, clothingOrderLineIds: [11] },
      { clothingOrderId: 2, clothingOrderLineIds: [21] },
    ]);
  });

  it('has no batch when nothing is ticked', () => {
    expect(handOutBatchesOf(orders, new Set())).toEqual([]);
  });
});

describe('handOutQueueOf', () => {
  const personal = (
    clothingOrderId: number,
    personId: number,
    state: ManagedClothingOrderLine['state'],
  ): ManagedClothingOrder => ({
    ...orderOf(clothingOrderId, [lineOf(clothingOrderId * 10, state, true)]),
    person: { personId, firstName: 'Lena', lastName: 'Hoffmann' },
  });
  const keysOf = (orders: readonly ManagedClothingOrder[], held: readonly string[]): string[] =>
    handOutQueueOf(orders, held).map((person) => person.key);

  it('keeps a person in place when nothing of theirs is left to hand out', () => {
    const orders = [personal(1, 7, 'handedOut'), personal(2, 8, 'open')];

    expect(keysOf(orders, [])).toEqual(['person:7', 'person:8']);
  });

  it('keeps the held places when an older order leaves the queue', () => {
    const orders = [personal(2, 8, 'open'), personal(3, 7, 'open'), personal(4, 9, 'open')];

    expect(keysOf(orders, ['person:7', 'person:8'])).toEqual(['person:7', 'person:8', 'person:9']);
  });
});
