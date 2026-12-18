import type { Cart } from './cart';
import { EMPTY_CART, parseStoredCart, serialiseCart } from './cart';
import type { OrderRequest } from './cart-schemas';
import { OrderRequestSchema } from './cart-schemas';

const CART_KEY_PREFIX = 'furria.clothing.cart.';
const ORDER_REQUEST_KEY_PREFIX = 'furria.clothing.order-request.';
const CHANGE_EVENT = 'furria:clothing-cart';

const keyOf = (accountId: number): string => `${CART_KEY_PREFIX}${accountId}`;
const orderRequestKeyOf = (accountId: number): string => `${ORDER_REQUEST_KEY_PREFIX}${accountId}`;

const readRaw = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeRaw = (key: string, raw: string | null): boolean => {
  try {
    if (raw === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, raw);
    }

    return true;
  } catch {
    return false;
  }
};

let lastRaw: string | null = null;
let lastCart: Cart = EMPTY_CART;

export const readCart = (accountId: number | null): Cart => {
  if (accountId === null) {
    return EMPTY_CART;
  }

  const raw = readRaw(keyOf(accountId));

  if (raw !== lastRaw) {
    lastRaw = raw;
    lastCart = parseStoredCart(raw);
  }

  return lastCart;
};

export const storeCart = (accountId: number, cart: Cart): boolean => {
  const stored = writeRaw(keyOf(accountId), cart.length === 0 ? null : serialiseCart(cart));
  window.dispatchEvent(new Event(CHANGE_EVENT));

  return stored;
};

const parseOrderRequest = (raw: string): OrderRequest | null => {
  try {
    return OrderRequestSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
};

export const readOrderRequest = (accountId: number): OrderRequest | null => {
  const raw = readRaw(orderRequestKeyOf(accountId));

  return raw === null ? null : parseOrderRequest(raw);
};

export const storeOrderRequest = (accountId: number, request: OrderRequest | null): void => {
  writeRaw(orderRequestKeyOf(accountId), request === null ? null : JSON.stringify(request));
};

export const clearCart = (accountId: number): void => {
  storeOrderRequest(accountId, null);
  storeCart(accountId, []);
};

export const subscribeToCart = (onChange: () => void): (() => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
};
