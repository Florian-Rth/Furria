import type { Cart } from './cart';
import type { CartLine } from './cart-schemas';
import type { ClothingShopArticle } from './schemas';

export type FreshArticle =
  | { state: 'unknown' }
  | { state: 'gone' }
  | { state: 'found'; article: ClothingShopArticle };

export type CartLineStanding = 'kept' | 'updated' | 'unavailable';

export interface ReconciledLine {
  line: CartLine;
  standing: CartLineStanding;
}

export interface ReconciledCart {
  lines: readonly ReconciledLine[];
  orderable: Cart;
}

const UNKNOWN: FreshArticle = { state: 'unknown' };
const LOAN_QUANTITY = 1;

const freshLineOf = (line: CartLine, article: ClothingShopArticle): CartLine | null => {
  const variant = article.variants.find(
    (entry) => entry.clothingVariantId === line.clothingVariantId,
  );

  if (variant === undefined || (line.design !== undefined && !article.isPersonalisationOffered)) {
    return null;
  }

  return {
    ...line,
    articleName: article.name,
    kind: article.kind,
    silhouette: article.silhouette,
    colourName: variant.colourName,
    colourHex: variant.colourHex,
    size: variant.size,
    unitPriceCents: article.kind === 'loan' ? 0 : variant.priceCents,
    quantity: article.kind === 'loan' ? LOAN_QUANTITY : line.quantity,
  };
};

const isSameLine = (stored: CartLine, fresh: CartLine): boolean =>
  stored.articleName === fresh.articleName &&
  stored.kind === fresh.kind &&
  stored.silhouette === fresh.silhouette &&
  stored.colourName === fresh.colourName &&
  stored.colourHex === fresh.colourHex &&
  stored.size === fresh.size &&
  stored.unitPriceCents === fresh.unitPriceCents &&
  stored.quantity === fresh.quantity;

const reconcileLine = (line: CartLine, fresh: FreshArticle): ReconciledLine => {
  if (fresh.state === 'unknown') {
    return { line, standing: 'kept' };
  }
  if (fresh.state === 'gone') {
    return { line, standing: 'unavailable' };
  }

  const freshLine = freshLineOf(line, fresh.article);

  if (freshLine === null) {
    return { line, standing: 'unavailable' };
  }

  return isSameLine(line, freshLine)
    ? { line, standing: 'kept' }
    : { line: freshLine, standing: 'updated' };
};

export const reconcileCart = (
  cart: Cart,
  freshArticles: ReadonlyMap<number, FreshArticle>,
): ReconciledCart => {
  const lines = cart.map((line) =>
    reconcileLine(line, freshArticles.get(line.clothingArticleId) ?? UNKNOWN),
  );

  return {
    lines,
    orderable: lines.filter((entry) => entry.standing !== 'unavailable').map((entry) => entry.line),
  };
};
