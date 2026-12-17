import { refusalMessageOf } from '@furria/api-client';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { Picture } from '@/lib/api/schemas';
import { formatEuroCents } from '@/lib/money';
import {
  useClothingCatalogueQuery,
  useClothingOrderPlacement,
  useFreshCartArticles,
  useMyClothingOrderQuery,
  useMyPrintLogosQuery,
} from '../api';
import type { Cart, CartPayment } from '../cart';
import {
  cartTotals,
  lineKeyOf,
  linePriceCentsOf,
  maxQuantityOf,
  orderLinesOf,
  paymentOf,
} from '../cart';
import type { FreshArticle, ReconciledLine } from '../cart-reconcile';
import { reconcileCart } from '../cart-reconcile';
import type { CartLine } from '../cart-schemas';
import {
  batchFactOf,
  ORDER_LABEL,
  PAYMENT_LABELS,
  piecesLabel,
  placedOrderLine,
} from '../clothing-copy';
import { redesignTargetOf } from '../clothing-paths';
import type { DesignPlate } from '../design-plates';
import { cartPlatesOf } from '../design-plates';
import type { MyClothingOrder } from '../schemas';
import { designLineOf } from '../template-copy';
import { useClothingCart } from './use-clothing-cart';
import { useDesignRefusals } from './use-design-refusals';
import { usePrintRequote } from './use-print-requote';

export interface ClothingCartRow {
  lineKey: string;
  line: CartLine;
  designLine: string | null;
  plates: readonly DesignPlate[];
  photo: Picture | null;
  price: string;
  maxQuantity: number;
  unavailable: boolean;
  needsRedesign: boolean;
  batchFact: string | null;
}

export interface ClothingPlacedOrder {
  clothingOrderId: number;
  summary: string;
}

export interface ClothingCartPage {
  ready: boolean;
  busy: boolean;
  rows: readonly ClothingCartRow[];
  total: string;
  units: number;
  payment: CartPayment;
  placed: ClothingPlacedOrder | null;
  refusal: string | null;
  setQuantity: (lineKey: string, quantity: number) => void;
  remove: (lineKey: string) => void;
  redesign: (lineKey: string) => void;
  action: KkScreenActionBar | undefined;
}

const placedSummaryOf = (clothingOrderId: number, order: MyClothingOrder | null): string =>
  order === null
    ? placedOrderLine(clothingOrderId)
    : [
        placedOrderLine(clothingOrderId),
        formatEuroCents(order.totalCents),
        PAYMENT_LABELS[paymentOf(order.totalCents)],
      ].join(' · ');

const NO_PHOTOS = new Map<number, Picture | null>();
const NO_PLATES: readonly DesignPlate[] = [];
const NO_LOGOS: readonly PrintLogo[] = [];

const linePlatesOf = (
  line: CartLine,
  fresh: FreshArticle | undefined,
  logos: readonly PrintLogo[],
): readonly DesignPlate[] =>
  line.design === undefined || fresh?.state !== 'found'
    ? NO_PLATES
    : cartPlatesOf(line.design.data, fresh.article.printAreas, {
        logos: [...logos, ...fresh.article.fixedLogos],
        foils: fresh.article.foils,
      });

const lineBatchFactOf = (line: CartLine, fresh: FreshArticle | undefined): string | null => {
  if (fresh?.state !== 'found') {
    return null;
  }

  const variant = fresh.article.variants.find(
    (entry) => entry.clothingVariantId === line.clothingVariantId,
  );

  return variant?.availability === 'inBatch' ? batchFactOf(fresh.article.batch) : null;
};

const hasDesignedLine = (cart: Cart): boolean => cart.some((line) => line.design !== undefined);

const articleIdsOf = (cart: Cart): number[] => [
  ...new Set(cart.map((line) => line.clothingArticleId)),
];

export const useClothingCartPage = (): ClothingCartPage => {
  const cart = useClothingCart();
  const catalogue = useClothingCatalogueQuery();
  const fresh = useFreshCartArticles(articleIdsOf(cart.lines));
  const placement = useClothingOrderPlacement(cart.accountId);
  const logosQuery = useMyPrintLogosQuery(hasDesignedLine(cart.lines));
  const logos = logosQuery.data?.logos ?? NO_LOGOS;
  const logoIds =
    logosQuery.data === undefined
      ? null
      : new Set(
          logosQuery.data.logos.flatMap((logo) => (logo.isPending ? [] : [logo.printLogoId])),
        );
  const refusals = useDesignRefusals();
  const requote = usePrintRequote(cart.repricePrints, refusals.mark);
  const navigate = useNavigate();
  const placedOrderId = placement.data?.clothingOrderId ?? null;
  const placedOrder = useMyClothingOrderQuery(placedOrderId);
  const reconciled = reconcileCart(cart.lines, fresh.articles, {
    logoIds,
    refusedLineKeys: refusals.refusedLineKeys,
  });
  const totals = cartTotals(reconciled.orderable);

  const photos =
    catalogue.data === undefined
      ? NO_PHOTOS
      : new Map(
          catalogue.data.articles.map((article) => [article.clothingArticleId, article.frontPhoto]),
        );

  const rowOf = ({ line, standing }: ReconciledLine): ClothingCartRow => ({
    lineKey: lineKeyOf(line),
    line,
    designLine:
      line.design === undefined
        ? null
        : designLineOf(
            line.design.templateName,
            line.design.texts,
            formatEuroCents(line.design.printPriceCents),
          ),
    plates: linePlatesOf(line, fresh.articles.get(line.clothingArticleId), logos),
    photo: photos.get(line.clothingArticleId) ?? null,
    price: formatEuroCents(linePriceCentsOf(line)),
    maxQuantity: maxQuantityOf(reconciled.orderable, line),
    unavailable: standing === 'unavailable',
    needsRedesign: standing === 'redesign',
    batchFact: lineBatchFactOf(line, fresh.articles.get(line.clothingArticleId)),
  });

  const order = (): void => {
    const ordered = reconciled.orderable;
    placement.mutate(
      {
        requestKey: cart.orderRequestKey(ordered),
        lines: orderLinesOf(ordered),
      },
      {
        onError: (error) => {
          requote(error, ordered);
          refusals.check(error, ordered, cart.lines);
        },
      },
    );
  };

  const setQuantity = (lineKey: string, quantity: number): void => {
    placement.reset();
    cart.setQuantity(lineKey, quantity);
  };

  const remove = (lineKey: string): void => {
    placement.reset();
    cart.remove(lineKey);
  };

  const redesign = (lineKey: string): void => {
    const entry = reconciled.lines.find(
      (reconciledLine) => lineKeyOf(reconciledLine.line) === lineKey,
    );
    const target =
      entry === undefined || entry.redesignIn === null
        ? null
        : redesignTargetOf(entry.line, entry.redesignIn);
    if (target !== null) {
      void navigate(target);
    }
  };

  const total = formatEuroCents(totals.totalCents);
  const isEmpty = reconciled.orderable.length === 0;

  return {
    ready: cart.ready,
    busy: placement.isPending,
    rows: reconciled.lines.map(rowOf),
    total,
    units: totals.units,
    payment: paymentOf(totals.totalCents),
    placed:
      placedOrderId === null
        ? null
        : {
            clothingOrderId: placedOrderId,
            summary: placedSummaryOf(placedOrderId, placedOrder.data?.order ?? null),
          },
    refusal: refusalMessageOf(placement.error),
    setQuantity,
    remove,
    redesign,
    action:
      isEmpty || placedOrderId !== null
        ? undefined
        : {
            context: `${piecesLabel(totals.units)} · ${total}`,
            primary: {
              label: ORDER_LABEL,
              icon: 'check',
              onSelect: order,
              loading: placement.isPending,
              disabled: !cart.ready || fresh.checking,
            },
          },
  };
};
