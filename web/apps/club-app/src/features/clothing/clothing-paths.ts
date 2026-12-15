import type { KkScreenOrigin } from '@furria/ui/screen-declaration';

export const CLOTHING_PATH = '/clothing';
export const CLOTHING_ARTICLE_PATH = '/clothing/articles/$articleId';
export const CLOTHING_TEMPLATE_PATH = '/clothing/articles/$articleId/template';
export const CLOTHING_CART_PATH = '/clothing/cart';
export const CLOTHING_ORDERS_PATH = '/clothing/orders';
export const CLOTHING_ORDER_PATH = '/clothing/orders/$orderId';

export const CLOTHING_TITLE = 'Klamotten';
export const CLOTHING_CART_TITLE = 'Warenkorb';
export const CLOTHING_ACCOUNT_TITLE = 'Mein Konto';

export const CLOTHING_ORIGIN: KkScreenOrigin = { label: CLOTHING_TITLE, to: CLOTHING_PATH };
export const CLOTHING_ACCOUNT_ORIGIN: KkScreenOrigin = {
  label: CLOTHING_ACCOUNT_TITLE,
  to: CLOTHING_ORDERS_PATH,
};
