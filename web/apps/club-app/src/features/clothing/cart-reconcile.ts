import type { Cart } from './cart';
import { lineKeyOf } from './cart';
import type { CartLine } from './cart-schemas';
import type { ClothingDesignData, ClothingDesignLayer } from './design-schemas';
import type { PrintTemplateSlot } from './print-schemas';
import type { ClothingShopArticle } from './schemas';
import { plansByAreaOf, slotPlansOf } from './template-design';

export type FreshArticle =
  | { state: 'unknown' }
  | { state: 'gone' }
  | { state: 'found'; article: ClothingShopArticle; offeredTemplateIds: ReadonlySet<number> };

export type CartLineStanding = 'kept' | 'updated' | 'redesign' | 'unavailable';

export type RedesignIn = 'template' | 'free';

export interface ReconciledLine {
  line: CartLine;
  standing: CartLineStanding;
  redesignIn: RedesignIn | null;
}

interface OfferedArticle {
  article: ClothingShopArticle;
  offeredTemplateIds: ReadonlySet<number>;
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

const holdsLogos = (
  data: ClothingDesignData,
  article: ClothingShopArticle,
  logoIds: ReadonlySet<number> | null,
): boolean =>
  logoIds === null ||
  layersOf(data).every(
    ({ printLogoId }) =>
      printLogoId === null ||
      logoIds.has(printLogoId) ||
      article.fixedLogos.some((logo) => logo.printLogoId === printLogoId),
  );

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

const fillsFixedSlot = (layer: ClothingDesignLayer, slot: PrintTemplateSlot): boolean =>
  (layer.plotFoilId === null || layer.plotFoilId === slot.plotFoilId) &&
  (slot.element === 'logo'
    ? layer.printLogoId === slot.fixedLogoId
    : layer.text === slot.fixedText);

const fillsSlot = (
  layer: ClothingDesignLayer,
  slot: PrintTemplateSlot,
  article: ClothingShopArticle,
): boolean => {
  if (
    layer.kind !== (slot.element === 'logo' ? 'logo' : 'text') ||
    layer.fontKey !== slot.fontKey
  ) {
    return false;
  }

  switch (slot.fill) {
    case 'fixed':
      return fillsFixedSlot(layer, slot);
    case 'groupName':
      return article.ownGroups.some((group) => group.name === layer.text);
    case 'member':
      return slot.maxChars === null || Array.from(layer.text ?? '').length <= slot.maxChars;
  }
};

const fitsTemplate = (data: ClothingDesignData, offered: OfferedArticle): boolean => {
  const { article, offeredTemplateIds } = offered;
  if (data.printTemplateId === null) {
    return true;
  }
  const template = offeredTemplateIds.has(data.printTemplateId)
    ? article.templates.find((entry) => entry.printTemplateId === data.printTemplateId)
    : undefined;
  const plans = template === undefined ? [] : slotPlansOf(template, article.printAreas);
  const byArea = plansByAreaOf(plans);
  if (
    template === undefined ||
    plans.length !== template.slots.length ||
    byArea.size !== data.areas.length
  ) {
    return false;
  }

  return data.areas.every((area) => {
    const areaPlans = byArea.get(area.printAreaId) ?? [];

    return (
      areaPlans.length === area.layers.length &&
      area.layers.every((layer, index) => {
        const plan = areaPlans[index];

        return plan !== undefined && fillsSlot(layer, plan.slot, article);
      })
    );
  });
};

const designFits = (
  data: ClothingDesignData,
  offered: OfferedArticle,
  logoIds: ReadonlySet<number> | null,
): boolean =>
  holdsLogos(data, offered.article, logoIds) &&
  holdsFoils(data, offered.article) &&
  holdsAreas(data, offered.article) &&
  fitsTemplate(data, offered);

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
  offered: OfferedArticle | null,
  checks: DesignChecks,
): boolean =>
  line.design !== undefined &&
  (checks.refusedLineKeys.has(lineKeyOf(line)) ||
    (offered !== null && !designFits(line.design.data, offered, checks.logoIds)));

const redesignInOf = (line: CartLine, offered: OfferedArticle | null): RedesignIn => {
  const printTemplateId = line.design?.data.printTemplateId ?? null;
  if (printTemplateId === null) {
    return 'free';
  }

  return offered === null || offered.offeredTemplateIds.has(printTemplateId) ? 'template' : 'free';
};

const redesignOf = (line: CartLine, offered: OfferedArticle | null): ReconciledLine => ({
  line,
  standing: 'redesign',
  redesignIn: redesignInOf(line, offered),
});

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
    return { line, standing: 'unavailable', redesignIn: null };
  }
  if (fresh.state === 'unknown') {
    return needsRedesign(line, null, checks)
      ? redesignOf(line, null)
      : { line, standing: 'kept', redesignIn: null };
  }

  const freshLine = freshLineOf(line, fresh.article);

  if (freshLine === null) {
    return { line, standing: 'unavailable', redesignIn: null };
  }
  if (needsRedesign(freshLine, fresh, checks)) {
    return redesignOf(freshLine, fresh);
  }

  return isSameLine(line, freshLine)
    ? { line, standing: 'kept', redesignIn: null }
    : { line: freshLine, standing: 'updated', redesignIn: null };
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
