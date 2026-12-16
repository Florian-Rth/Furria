import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { RedesignIn } from './cart-reconcile';
import type { CartLine } from './cart-schemas';

export const CLOTHING_PATH = '/clothing';
export const CLOTHING_ARTICLE_PATH = '/clothing/articles/$articleId';
export const CLOTHING_TEMPLATE_PATH = '/clothing/articles/$articleId/template';
export const CLOTHING_FREE_DESIGN_PATH = '/clothing/articles/$articleId/design';
export const CLOTHING_CART_PATH = '/clothing/cart';
export const CLOTHING_ORDERS_PATH = '/clothing/orders';
export const CLOTHING_ORDER_PATH = '/clothing/orders/$orderId';

export interface RedesignTarget {
  to: typeof CLOTHING_TEMPLATE_PATH | typeof CLOTHING_FREE_DESIGN_PATH;
  params: { articleId: string };
  search: { variant: number; redo: string };
}

export const redesignTargetOf = (line: CartLine, redesignIn: RedesignIn): RedesignTarget | null =>
  line.design === undefined
    ? null
    : {
        to: redesignIn === 'free' ? CLOTHING_FREE_DESIGN_PATH : CLOTHING_TEMPLATE_PATH,
        params: { articleId: String(line.clothingArticleId) },
        search: { variant: line.clothingVariantId, redo: line.design.designKey },
      };

export const CLOTHING_TITLE = 'Klamotten';
export const CLOTHING_CART_TITLE = 'Warenkorb';
export const CLOTHING_ACCOUNT_TITLE = 'Mein Konto';

export const CLOTHING_ORIGIN: KkScreenOrigin = { label: CLOTHING_TITLE, to: CLOTHING_PATH };
export const CLOTHING_ACCOUNT_ORIGIN: KkScreenOrigin = {
  label: CLOTHING_ACCOUNT_TITLE,
  to: CLOTHING_ORDERS_PATH,
};
