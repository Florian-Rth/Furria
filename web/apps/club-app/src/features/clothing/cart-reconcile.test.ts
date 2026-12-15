import { describe, expect, it } from 'vitest';
import type { FreshArticle } from './cart-reconcile';
import { reconcileCart } from './cart-reconcile';
import type { CartLine } from './cart-schemas';
import type { ClothingShopArticle } from './schemas';

const hoodieLine = (clothingVariantId: number, quantity: number): CartLine => ({
  clothingVariantId,
  clothingArticleId: 1,
  articleName: 'Vereinshoodie',
  kind: 'sale',
  silhouette: 'hoodie',
  colourName: 'Schwarz',
  colourHex: '#1E2024',
  size: 'M',
  unitPriceCents: 3900,
  quantity,
});

const hoodie = (
  overrides: Partial<ClothingShopArticle>,
  variantPrices: readonly [number, number][],
): ClothingShopArticle => ({
  clothingArticleId: 1,
  name: 'Vereinshoodie',
  kind: 'sale',
  category: 'tops',
  silhouette: 'hoodie',
  basePriceCents: 3900,
  isPersonalisable: false,
  isPersonalisationOffered: false,
  frontPhoto: null,
  backPhoto: null,
  forGroups: [],
  holdsOpenLoan: false,
  batch: null,
  printAreas: [],
  templates: [],
  foils: [],
  plotFonts: [],
  variants: variantPrices.map(([clothingVariantId, priceCents]) => ({
    clothingVariantId,
    colourName: 'Schwarz',
    colourHex: '#1E2024',
    size: 'M',
    surchargeCents: 0,
    priceCents,
    availability: 'inStock',
  })),
  ...overrides,
});

const found = (article: ClothingShopArticle): FreshArticle => ({ state: 'found', article });

const summaryOf = (
  cart: readonly CartLine[],
  fresh: FreshArticle | null,
  logoIds: ReadonlySet<number> | null = null,
): {
  standings: string[];
  orderable: [number, number, number][];
  names: string[];
} => {
  const reconciled = reconcileCart(cart, new Map(fresh === null ? [] : [[1, fresh]]), logoIds);

  return {
    standings: reconciled.lines.map((entry) => entry.standing),
    orderable: reconciled.orderable.map((line) => [
      line.clothingVariantId,
      line.quantity,
      line.unitPriceCents,
    ]),
    names: reconciled.lines.map((entry) => entry.line.articleName),
  };
};

describe('reconcileCart', () => {
  it.each([
    {
      name: 'keeps a line while its article is still loading',
      fresh: null,
      standings: ['kept'],
      orderable: [[10, 2, 3900]],
      names: ['Vereinshoodie'],
    },
    {
      name: 'keeps a line the fresh article confirms',
      fresh: found(hoodie({}, [[10, 3900]])),
      standings: ['kept'],
      orderable: [[10, 2, 3900]],
      names: ['Vereinshoodie'],
    },
    {
      name: 'takes the fresh price',
      fresh: found(hoodie({}, [[10, 4500]])),
      standings: ['updated'],
      orderable: [[10, 2, 4500]],
      names: ['Vereinshoodie'],
    },
    {
      name: 'takes the fresh name',
      fresh: found(hoodie({ name: 'Kapuzenpulli' }, [[10, 3900]])),
      standings: ['updated'],
      orderable: [[10, 2, 3900]],
      names: ['Kapuzenpulli'],
    },
    {
      name: 'turns a line into one free piece when the article became a loan',
      fresh: found(hoodie({ kind: 'loan' }, [[10, 0]])),
      standings: ['updated'],
      orderable: [[10, 1, 0]],
      names: ['Vereinshoodie'],
    },
    {
      name: 'flags a line whose variant was switched off',
      fresh: found(hoodie({}, [[11, 3900]])),
      standings: ['unavailable'],
      orderable: [],
      names: ['Vereinshoodie'],
    },
    {
      name: 'flags a line whose article is gone',
      fresh: { state: 'gone' } as const,
      standings: ['unavailable'],
      orderable: [],
      names: ['Vereinshoodie'],
    },
    {
      name: 'keeps a line whose article could not be checked',
      fresh: { state: 'unknown' } as const,
      standings: ['kept'],
      orderable: [[10, 2, 3900]],
      names: ['Vereinshoodie'],
    },
  ])('$name', ({ fresh, standings, orderable, names }) => {
    expect(summaryOf([hoodieLine(10, 2)], fresh)).toEqual({ standings, orderable, names });
  });

  it('orders only the lines still available', () => {
    const summary = summaryOf(
      [hoodieLine(10, 2), hoodieLine(11, 3)],
      found(hoodie({}, [[11, 3900]])),
    );

    expect(summary.standings).toEqual(['unavailable', 'kept']);
    expect(summary.orderable).toEqual([[11, 3, 3900]]);
  });
});

describe('reconcileCart with designs', () => {
  const designedLine: CartLine = {
    ...hoodieLine(10, 1),
    design: {
      designKey: 'a',
      data: { printTemplateId: 2, areas: [] },
      printPriceCents: 1200,
      templateName: 'Name + Nummer',
      texts: ['LENA'],
    },
  };

  it.each([
    { name: 'keeps a design while personalisation is offered', offered: true, standing: 'kept' },
    {
      name: 'flags a design once personalisation is no longer offered',
      offered: false,
      standing: 'unavailable',
    },
  ])('$name', ({ offered, standing }) => {
    const fresh = found(hoodie({ isPersonalisationOffered: offered }, [[10, 3900]]));

    expect(summaryOf([designedLine], fresh).standings).toEqual([standing]);
  });

  const logoLine: CartLine = {
    ...designedLine,
    design: {
      designKey: 'b',
      data: {
        printTemplateId: 2,
        areas: [
          {
            printAreaId: 1,
            layers: [
              {
                kind: 'logo',
                xMm: 0,
                yMm: 0,
                rotationDeg: 0,
                scale: 1,
                plotFoilId: null,
                text: null,
                fontKey: null,
                pathData: null,
                printLogoId: 6,
                boxWidthMm: 80,
                boxHeightMm: 40,
              },
            ],
          },
        ],
      },
      printPriceCents: 600,
      templateName: 'Logo Brust',
      texts: [],
    },
  };

  it.each([
    { name: 'keeps a logo design while the logo list is loading', logoIds: null, standing: 'kept' },
    { name: 'keeps a logo design while its logo is held', logoIds: [6], standing: 'kept' },
    { name: 'flags a logo design once its logo is gone', logoIds: [7], standing: 'unavailable' },
  ])('$name', ({ logoIds, standing }) => {
    const fresh = found(hoodie({ isPersonalisationOffered: true }, [[10, 3900]]));

    expect(
      summaryOf([logoLine], fresh, logoIds === null ? null : new Set(logoIds)).standings,
    ).toEqual([standing]);
  });
});
