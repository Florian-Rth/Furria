import { useSyncExternalStore } from 'react';
import { useMeQuery } from '@/features/session/api';
import type { Cart, CartSaveOutcome, CartTotals } from '../cart';
import { addToCart, cartTotals, orderRequestFor, removeFromCart, setLineQuantity } from '../cart';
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
  setQuantity: (clothingVariantId: number, quantity: number) => void;
  remove: (clothingVariantId: number) => void;
  orderRequestKey: (ordered: Cart) => string;
}

export const useClothingCart = (): ClothingCart => {
  const me = useMeQuery();
  const accountId = me.data?.accountId ?? null;
  const lines = useSyncExternalStore(subscribeToCart, () => readCart(accountId));

  const write = (next: Cart): boolean => accountId !== null && storeCart(accountId, next);

  const add = (item: CartItem, quantity: number): CartSaveOutcome => {
    const current = readCart(accountId);
    const change = addToCart(current, item, quantity);

    if (change.cart === current) {
      return change.outcome;
    }

    return write(change.cart) ? change.outcome : 'unsaved';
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
    add,
    setQuantity: (clothingVariantId, quantity) => {
      write(setLineQuantity(readCart(accountId), clothingVariantId, quantity));
    },
    remove: (clothingVariantId) => {
      write(removeFromCart(readCart(accountId), clothingVariantId));
    },
    orderRequestKey,
  };
};
