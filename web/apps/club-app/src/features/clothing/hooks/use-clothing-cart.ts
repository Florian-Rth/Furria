import { useSyncExternalStore } from 'react';
import { useMeQuery } from '@/features/session/api';
import type { Cart, CartChange, CartSaveOutcome, CartTotals } from '../cart';
import {
  addToCart,
  cartTotals,
  orderRequestFor,
  removeFromCart,
  replaceLine,
  repricePrints,
  setLineQuantity,
} from '../cart';
import type { CartItem } from '../cart-schemas';
import {
  readCart,
  readOrderRequest,
  storeCart,
  storeOrderRequest,
  subscribeToCart,
} from '../cart-store';
import { newRequestKey } from '../request-key';

export interface ClothingCart {
  accountId: number | null;
  ready: boolean;
  lines: Cart;
  totals: CartTotals;
  add: (item: CartItem, quantity: number) => CartSaveOutcome;
  replace: (lineKey: string, item: CartItem) => CartSaveOutcome;
  setQuantity: (lineKey: string, quantity: number) => void;
  remove: (lineKey: string) => void;
  repricePrints: (printPrices: ReadonlyMap<string, number>) => void;
  orderRequestKey: (ordered: Cart) => string;
}

export const useClothingCart = (): ClothingCart => {
  const me = useMeQuery();
  const accountId = me.data?.accountId ?? null;
  const lines = useSyncExternalStore(subscribeToCart, () => readCart(accountId));

  const write = (next: Cart): boolean => accountId !== null && storeCart(accountId, next);

  const save = (change: (current: Cart) => CartChange): CartSaveOutcome => {
    const current = readCart(accountId);
    const changed = change(current);

    if (changed.cart === current) {
      return changed.outcome;
    }

    return write(changed.cart) ? changed.outcome : 'unsaved';
  };

  const orderRequestKey = (ordered: Cart): string => {
    if (accountId === null) {
      return newRequestKey();
    }
    const request = orderRequestFor(readOrderRequest(accountId), ordered, newRequestKey());
    storeOrderRequest(accountId, request);

    return request.requestKey;
  };

  return {
    accountId,
    ready: accountId !== null,
    lines,
    totals: cartTotals(lines),
    add: (item, quantity) => save((current) => addToCart(current, item, quantity)),
    replace: (lineKey, item) => save((current) => replaceLine(current, lineKey, item)),
    setQuantity: (lineKey, quantity) => {
      write(setLineQuantity(readCart(accountId), lineKey, quantity));
    },
    remove: (lineKey) => {
      write(removeFromCart(readCart(accountId), lineKey));
    },
    repricePrints: (printPrices) => {
      write(repricePrints(readCart(accountId), printPrices));
    },
    orderRequestKey,
  };
};
