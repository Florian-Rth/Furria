import { describe, expect, it } from 'vitest';
import { handOutBatchesOf } from './hand-out-queue';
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
