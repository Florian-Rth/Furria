import type { ClothingHubTab } from './clothing-hub-copy';

const ROUTE_PREFIX = '/_app/manage/clothing/';
const NO_PANE_KEY = 'none';

export type ClothingPane =
  | { kind: 'order'; clothingOrderId: number }
  | { kind: 'handOut' }
  | { kind: 'newArticle' }
  | { kind: 'article'; clothingArticleId: number }
  | { kind: 'stock'; clothingArticleId: number }
  | { kind: 'newLoan' };

export interface ClothingRouteMatch {
  routeId: string;
  params: Partial<Record<string, string>>;
}

export interface ClothingHubPlace {
  tab: ClothingHubTab;
  pane: ClothingPane | null;
}

const idOf = (text: string | undefined): number | null => {
  const id = Number(text);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const ORDERS_HOME: ClothingHubPlace = { tab: 'orders', pane: null };

const articlePlaceOf = (text: string | undefined, kind: 'article' | 'stock'): ClothingHubPlace => {
  const clothingArticleId = idOf(text);

  return {
    tab: 'articles',
    pane: clothingArticleId === null ? null : { kind, clothingArticleId },
  };
};

export const clothingPlaceOf = (match: ClothingRouteMatch | undefined): ClothingHubPlace => {
  if (match === undefined) {
    return ORDERS_HOME;
  }

  switch (match.routeId.replace(ROUTE_PREFIX, '')) {
    case 'orders/$orderId': {
      const clothingOrderId = idOf(match.params.orderId);
      return {
        tab: 'orders',
        pane: clothingOrderId === null ? null : { kind: 'order', clothingOrderId },
      };
    }
    case 'hand-out':
      return { tab: 'orders', pane: { kind: 'handOut' } };
    case 'articles':
      return { tab: 'articles', pane: null };
    case 'articles_/new':
      return { tab: 'articles', pane: { kind: 'newArticle' } };
    case 'articles_/$articleId':
      return articlePlaceOf(match.params.articleId, 'article');
    case 'articles_/$articleId_/stock':
      return articlePlaceOf(match.params.articleId, 'stock');
    case 'loans':
      return { tab: 'loans', pane: null };
    case 'loans_/new':
      return { tab: 'loans', pane: { kind: 'newLoan' } };
    default:
      return ORDERS_HOME;
  }
};

export const clothingPaneKeyOf = (pane: ClothingPane | null): string => {
  if (pane === null) {
    return NO_PANE_KEY;
  }

  switch (pane.kind) {
    case 'order':
      return `order:${pane.clothingOrderId}`;
    case 'article':
    case 'stock':
      return `${pane.kind}:${pane.clothingArticleId}`;
    default:
      return pane.kind;
  }
};
