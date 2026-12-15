import type { Cart } from './cart';
import { lineKeyOf } from './cart';
import type { CartLine } from './cart-schemas';
import type {
  ClothingDesignData,
  ClothingDesignLayer,
  ClothingShopTemplateSlot,
} from './design-schemas';
import type { ClothingShopArticle } from './schemas';
import { slotPlansOf } from './template-design';

export type FreshArticle =
  | { state: 'unknown' }
  | { state: 'gone' }
  | { state: 'found'; article: ClothingShopArticle };

export type CartLineStanding = 'kept' | 'updated' | 'redesign' | 'unavailable';

export interface ReconciledLine {
  line: CartLine;
  standing: CartLineStanding;
}

export interface ReconciledCart {
  lines: readonly ReconciledLine[];
  orderable: Cart;
}

export interface DesignChecks {
  logoIds: ReadonlySet<number> | null;
  refusedLineKeys: ReadonlySet<string>;
}

const UNKNOWN: FreshArticle = { state: 'unknown' };
const LOAN_QUANTITY = 1;

const layersOf = (data: ClothingDesignData): ClothingDesignLayer[] =>
  data.areas.flatMap((area) => area.layers);

const holdsLogos = (data: ClothingDesignData, logoIds: ReadonlySet<number> | null): boolean =>
  logoIds === null ||
  layersOf(data).every((layer) => layer.printLogoId === null || logoIds.has(layer.printLogoId));

const holdsFoils = (data: ClothingDesignData, article: ClothingShopArticle): boolean =>
  layersOf(data).every(
    (layer) =>
      layer.plotFoilId === null ||
      article.foils.some((foil) => foil.plotFoilId === layer.plotFoilId),
  );

const holdsAreas = (data: ClothingDesignData, article: ClothingShopArticle): boolean =>
  data.areas.every((area) =>
    article.printAreas.some((printArea) => printArea.printAreaId === area.printAreaId),
  );

const fillsSlot = (layer: ClothingDesignLayer, slot: ClothingShopTemplateSlot): boolean => {
  if (slot.element === 'logo') {
    return layer.kind === 'logo';
  }

  return (
    layer.kind === 'text' &&
    layer.fontKey === slot.fontKey &&
    (slot.maxChars === null || Array.from(layer.text ?? '').length <= slot.maxChars)
  );
};

const fitsTemplate = (data: ClothingDesignData, article: ClothingShopArticle): boolean => {
  if (data.printTemplateId === null) {
    return true;
  }
  const template = article.templates.find(
    (entry) => entry.printTemplateId === data.printTemplateId,
  );
  const plans = template === undefined ? [] : slotPlansOf(template, article.printAreas);
  if (
    template === undefined ||
    plans.length !== template.slots.length ||
    plans.length !== data.areas.length
  ) {
    return false;
  }

  return data.areas.every((area) => {
    const plan = plans.find((entry) => entry.area.printAreaId === area.printAreaId);
    const [layer, ...extra] = area.layers;

    return (
      plan !== undefined && layer !== undefined && extra.length === 0 && fillsSlot(layer, plan.slot)
    );
  });
};

const designFits = (
  data: ClothingDesignData,
  article: ClothingShopArticle,
  logoIds: ReadonlySet<number> | null,
): boolean =>
  holdsLogos(data, logoIds) &&
  holdsFoils(data, article) &&
  holdsAreas(data, article) &&
  fitsTemplate(data, article);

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

const needsRedesign = (
  line: CartLine,
  article: ClothingShopArticle | null,
  checks: DesignChecks,
): boolean =>
  line.design !== undefined &&
  (checks.refusedLineKeys.has(lineKeyOf(line)) ||
    (article !== null && !designFits(line.design.data, article, checks.logoIds)));

const isSameLine = (stored: CartLine, fresh: CartLine): boolean =>
  stored.articleName === fresh.articleName &&
  stored.kind === fresh.kind &&
  stored.silhouette === fresh.silhouette &&
  stored.colourName === fresh.colourName &&
  stored.colourHex === fresh.colourHex &&
  stored.size === fresh.size &&
  stored.unitPriceCents === fresh.unitPriceCents &&
  stored.quantity === fresh.quantity;

const reconcileLine = (
  line: CartLine,
  fresh: FreshArticle,
  checks: DesignChecks,
): ReconciledLine => {
  if (fresh.state === 'gone') {
    return { line, standing: 'unavailable' };
  }
  if (fresh.state === 'unknown') {
    return { line, standing: needsRedesign(line, null, checks) ? 'redesign' : 'kept' };
  }

  const freshLine = freshLineOf(line, fresh.article);

  if (freshLine === null) {
    return { line, standing: 'unavailable' };
  }
  if (needsRedesign(freshLine, fresh.article, checks)) {
    return { line: freshLine, standing: 'redesign' };
  }

  return isSameLine(line, freshLine)
    ? { line, standing: 'kept' }
    : { line: freshLine, standing: 'updated' };
};

const isOrderable = (entry: ReconciledLine): boolean =>
  entry.standing === 'kept' || entry.standing === 'updated';

export const reconcileCart = (
  cart: Cart,
  freshArticles: ReadonlyMap<number, FreshArticle>,
  checks: DesignChecks,
): ReconciledCart => {
  const lines = cart.map((line) =>
    reconcileLine(line, freshArticles.get(line.clothingArticleId) ?? UNKNOWN, checks),
  );

  return {
    lines,
    orderable: lines.filter(isOrderable).map((entry) => entry.line),
  };
};
