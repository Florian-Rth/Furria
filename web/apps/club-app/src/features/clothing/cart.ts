import type { CartItem, CartLine, OrderRequest, StoredCart } from './cart-schemas';
import { StoredCartSchema } from './cart-schemas';
import type { ClothingDesignData } from './design-schemas';

export const MAX_LINE_QUANTITY = 20;
export const MAX_ORDER_UNITS = 50;
const LOAN_QUANTITY = 1;
const NO_UNITS = 0;

export type Cart = readonly CartLine[];

export type CartAddOutcome = 'added' | 'merged' | 'capped' | 'replaced' | 'unchanged' | 'full';

export type CartSaveOutcome = CartAddOutcome | 'unsaved';

export interface CartChange {
  cart: Cart;
  outcome: CartAddOutcome;
}

export type CartPayment = 'cashOnPickup' | 'handOutOnPickup';

export interface CartTotals {
  units: number;
  totalCents: number;
}

export type CartOrderDesign = ClothingDesignData & { expectedPrintPriceCents: number };

export interface CartOrderLine {
  clothingVariantId: number;
  quantity: number;
  design: CartOrderDesign | null;
}

export const EMPTY_CART: Cart = [];

const wholeOf = (quantity: number): number =>
  Number.isFinite(quantity) ? Math.trunc(quantity) : 1;

const isLoan = (item: CartItem): boolean => item.kind === 'loan';

export const lineKeyOf = (item: CartItem): string =>
  item.design === undefined
    ? `variant:${item.clothingVariantId}`
    : `design:${item.design.designKey}`;

export const piecePriceCentsOf = (item: CartItem): number =>
  item.unitPriceCents + (item.design?.printPriceCents ?? 0);

export const linePriceCentsOf = (line: CartLine): number => piecePriceCentsOf(line) * line.quantity;

export const cartUnits = (cart: Cart): number =>
  cart.reduce((units, line) => units + line.quantity, NO_UNITS);

export const cartTotals = (cart: Cart): CartTotals => ({
  units: cartUnits(cart),
  totalCents: cart.reduce((total, line) => total + linePriceCentsOf(line), 0),
});

export const paymentOf = (totalCents: number): CartPayment =>
  totalCents > 0 ? 'cashOnPickup' : 'handOutOnPickup';

const roomBeside = (cart: Cart, lineKey: string): number =>
  MAX_ORDER_UNITS - cartUnits(cart.filter((line) => lineKeyOf(line) !== lineKey));

export const maxQuantityOf = (cart: Cart, line: CartLine): number =>
  isLoan(line) ? LOAN_QUANTITY : Math.min(MAX_LINE_QUANTITY, roomBeside(cart, lineKeyOf(line)));

const addLoan = (cart: Cart, item: CartItem): CartChange => {
  const held = cart.find((line) => line.clothingArticleId === item.clothingArticleId);

  if (held === undefined) {
    return cartUnits(cart) >= MAX_ORDER_UNITS
      ? { cart, outcome: 'full' }
      : { cart: [...cart, { ...item, quantity: LOAN_QUANTITY }], outcome: 'added' };
  }
  if (held.clothingVariantId === item.clothingVariantId) {
    return { cart, outcome: 'unchanged' };
  }

  return {
    cart: cart.map((line) => (line === held ? { ...item, quantity: LOAN_QUANTITY } : line)),
    outcome: 'replaced',
  };
};

const saleOutcomeOf = (isCapped: boolean, isNew: boolean): CartAddOutcome => {
  if (isCapped) {
    return 'capped';
  }

  return isNew ? 'added' : 'merged';
};

const addSale = (cart: Cart, item: CartItem, quantity: number): CartChange => {
  const lineKey = lineKeyOf(item);
  const held = cart.find((line) => lineKeyOf(line) === lineKey);
  const heldQuantity = held?.quantity ?? NO_UNITS;
  const wanted = heldQuantity + Math.max(1, wholeOf(quantity));
  const ceiling = Math.min(MAX_LINE_QUANTITY, roomBeside(cart, lineKey));
  const next = Math.min(wanted, ceiling);

  if (next <= heldQuantity) {
    return { cart, outcome: 'full' };
  }

  const outcome = saleOutcomeOf(next < wanted, held === undefined);
  const cartWith =
    held === undefined
      ? [...cart, { ...item, quantity: next }]
      : cart.map((line) => (line === held ? { ...item, quantity: next } : line));

  return { cart: cartWith, outcome };
};

export const addToCart = (cart: Cart, item: CartItem, quantity: number): CartChange =>
  isLoan(item) ? addLoan(cart, item) : addSale(cart, item, quantity);

export const replaceLine = (cart: Cart, lineKey: string, item: CartItem): CartChange => {
  const held = cart.find((line) => lineKeyOf(line) === lineKey);

  if (held === undefined) {
    return addToCart(cart, item, 1);
  }

  const beside = cart.filter((line) => line !== held);
  const kept = addToCart(beside, item, held.quantity);
  const index = cart.indexOf(held);
  const placed = kept.cart.find((line) => lineKeyOf(line) === lineKeyOf(item));

  return placed === undefined || kept.cart.length !== cart.length
    ? { cart: kept.cart, outcome: kept.outcome }
    : {
        cart: cart.map((line, position) => (position === index ? placed : line)),
        outcome: 'replaced',
      };
};

export const setLineQuantity = (cart: Cart, lineKey: string, quantity: number): Cart =>
  cart.map((line) =>
    lineKeyOf(line) === lineKey
      ? {
          ...line,
          quantity: Math.max(1, Math.min(wholeOf(quantity), maxQuantityOf(cart, line))),
        }
      : line,
  );

export const removeFromCart = (cart: Cart, lineKey: string): Cart =>
  cart.filter((line) => lineKeyOf(line) !== lineKey);

export const repricePrints = (cart: Cart, printPrices: ReadonlyMap<string, number>): Cart =>
  cart.map((line) => {
    const printPriceCents = printPrices.get(lineKeyOf(line));

    return line.design === undefined || printPriceCents === undefined
      ? line
      : { ...line, design: { ...line.design, printPriceCents } };
  });

export const orderLinesOf = (cart: Cart): CartOrderLine[] =>
  cart.map((line) => ({
    clothingVariantId: line.clothingVariantId,
    quantity: line.quantity,
    design:
      line.design === undefined
        ? null
        : { ...line.design.data, expectedPrintPriceCents: line.design.printPriceCents },
  }));

const toItem = ({ quantity: _quantity, ...item }: CartLine): CartItem => item;

const NOTHING_STORED: StoredCart = { lines: [] };

const readStored = (raw: string): StoredCart => {
  try {
    return StoredCartSchema.parse(JSON.parse(raw));
  } catch {
    return NOTHING_STORED;
  }
};

export const parseStoredCart = (raw: string | null): Cart => {
  if (raw === null) {
    return EMPTY_CART;
  }

  return readStored(raw).lines.reduce<Cart>(
    (cart, line) =>
      line === null || line.quantity < 1 ? cart : addToCart(cart, toItem(line), line.quantity).cart,
    EMPTY_CART,
  );
};

export const serialiseCart = (cart: Cart): string => JSON.stringify({ lines: cart });

export const orderRequestFor = (
  stored: OrderRequest | null,
  cart: Cart,
  freshKey: string,
): OrderRequest => {
  const signature = serialiseCart(cart);

  return stored !== null && stored.signature === signature
    ? stored
    : { signature, requestKey: freshKey };
};
