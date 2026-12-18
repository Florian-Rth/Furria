import type { KkQuietScreenAction, KkScreenActions } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { ACCOUNT_ACTION_LABEL, cartActionLabel } from '../clothing-copy';
import { CLOTHING_CART_PATH, CLOTHING_ORDERS_PATH } from '../clothing-paths';
import { useClothingCart } from './use-clothing-cart';

const useCartAction = (): KkQuietScreenAction => {
  const navigate = useNavigate();
  const cart = useClothingCart();
  const units = cart.totals.units;

  const openCart = (): void => {
    void navigate({ to: CLOTHING_CART_PATH });
  };

  return {
    id: 'clothing-cart',
    label: cartActionLabel(units),
    icon: 'shoppingBag',
    count: units,
    link: { to: CLOTHING_CART_PATH },
    onSelect: openCart,
  };
};

export const useClothingCartActions = (): KkScreenActions => [useCartAction()];

export const useClothingActions = (): KkScreenActions => {
  const navigate = useNavigate();
  const cartAction = useCartAction();

  const openAccount = (): void => {
    void navigate({ to: CLOTHING_ORDERS_PATH });
  };

  return [
    {
      id: 'clothing-account',
      label: ACCOUNT_ACTION_LABEL,
      icon: 'person',
      link: { to: CLOTHING_ORDERS_PATH },
      onSelect: openAccount,
    },
    cartAction,
  ];
};
