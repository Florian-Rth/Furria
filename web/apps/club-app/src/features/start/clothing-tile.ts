import { orderHeading } from '@/features/clothing/clothing-copy';
import { formatEuroCents } from '@/lib/money';
import type { StartClothing, StartClothingOrder } from './schemas';

export interface ClothingTileLine {
  key: string;
  title: string;
  meta: string;
  clothingOrderId: number | null;
}

const META_SEPARATOR = ' · ';
const SUMMARY_KEY = 'summary';
const NO_LOANS = 'Keine Leihgaben bei dir';
const NO_ORDERS = 'Keine Bestellung offen';

const countedOf = (count: number, one: string, other: string): string =>
  `${count} ${count === 1 ? one : other}`;

const owedPartsOf = (owedCents: number): string[] =>
  owedCents > 0 ? [`${formatEuroCents(owedCents)} bar bei Abholung`] : [];

const readyLineOf = (order: StartClothingOrder): ClothingTileLine => ({
  key: `order-${order.clothingOrderId}`,
  title: `${countedOf(order.readyLineCount, 'Teil', 'Teile')} abholbereit`,
  meta: [orderHeading(order.clothingOrderId), ...owedPartsOf(order.owedCents)].join(META_SEPARATOR),
  clothingOrderId: order.clothingOrderId,
});

const loansLabelOf = (openLoanCount: number): string =>
  openLoanCount === 0 ? NO_LOANS : `${countedOf(openLoanCount, 'Leihgabe', 'Leihgaben')} bei dir`;

const ordersLabelOf = (openOrderCount: number): string =>
  openOrderCount === 0
    ? NO_ORDERS
    : countedOf(openOrderCount, 'Bestellung offen', 'Bestellungen offen');

const summaryLineOf = (clothing: StartClothing): ClothingTileLine =>
  clothing.openOrderCount === 0
    ? {
        key: SUMMARY_KEY,
        title: loansLabelOf(clothing.openLoanCount),
        meta: ordersLabelOf(clothing.openOrderCount),
        clothingOrderId: null,
      }
    : {
        key: SUMMARY_KEY,
        title: ordersLabelOf(clothing.openOrderCount),
        meta: loansLabelOf(clothing.openLoanCount),
        clothingOrderId: null,
      };

export const clothingTileLinesOf = (clothing: StartClothing): ClothingTileLine[] => [
  ...clothing.readyOrders.map(readyLineOf),
  summaryLineOf(clothing),
];
