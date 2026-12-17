import { describe, expect, it } from 'vitest';
import type { FreshArticle } from './cart-reconcile';
import { reconcileCart } from './cart-reconcile';
import type { CartLine } from './cart-schemas';
import type { ClothingDesignLayer } from './design-schemas';
import type { PrintArea, PrintTemplateSlot } from './print-schemas';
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
  fixedLogos: [],
  ownGroups: [],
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

const found = (
  article: ClothingShopArticle,
  offeredTemplateIds: readonly number[] = article.templates.map(
    (template) => template.printTemplateId,
  ),
): FreshArticle => ({ state: 'found', article, offeredTemplateIds: new Set(offeredTemplateIds) });

const summaryOf = (
  cart: readonly CartLine[],
  fresh: FreshArticle | null,
  logoIds: ReadonlySet<number> | null = null,
  refusedLineKeys: ReadonlySet<string> = new Set(),
): {
  standings: string[];
  orderable: [number, number, number][];
  names: string[];
} => {
  const reconciled = reconcileCart(cart, new Map(fresh === null ? [] : [[1, fresh]]), {
    logoIds,
    refusedLineKeys,
  });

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
      data: { printTemplateId: null, areas: [] },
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
        printTemplateId: null,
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
    { name: 'asks to redesign once its logo is gone', logoIds: [7], standing: 'redesign' },
  ])('$name', ({ logoIds, standing }) => {
    const breast = {
      printAreaId: 1,
      name: 'Brust links',
      side: 'front',
      placement: 'breastLeft',
      rectLeft: 0.5,
      rectTop: 0.2,
      rectWidth: 0.2,
      rectHeight: 0.1,
      maxWidthMm: 100,
      maxHeightMm: 100,
    } as const;
    const fresh = found(
      hoodie({ isPersonalisationOffered: true, printAreas: [breast] }, [[10, 3900]]),
    );

    expect(
      summaryOf([logoLine], fresh, logoIds === null ? null : new Set(logoIds)).standings,
    ).toEqual([standing]);
  });
});

describe('reconcileCart asking for a new design', () => {
  const textLayer = (overrides: Partial<ClothingDesignLayer>): ClothingDesignLayer => ({
    kind: 'text',
    xMm: 0,
    yMm: 0,
    rotationDeg: 0,
    scale: 1,
    plotFoilId: 3,
    text: 'LENA',
    fontKey: 'block',
    pathData: 'M0 0H10V10H0Z',
    printLogoId: null,
    boxWidthMm: null,
    boxHeightMm: null,
    ...overrides,
  });

  const lineWith = (layer: ClothingDesignLayer, printTemplateId: number | null): CartLine => ({
    ...hoodieLine(10, 1),
    design: {
      designKey: 'name',
      data: { printTemplateId, areas: [{ printAreaId: 4, layers: [layer] }] },
      printPriceCents: 900,
      templateName: printTemplateId === null ? null : 'Name',
      texts: ['LENA'],
    },
  });

  const area: PrintArea = {
    printAreaId: 4,
    name: 'Rücken oben',
    side: 'back',
    placement: 'backTop',
    rectLeft: 0.2,
    rectTop: 0.1,
    rectWidth: 0.6,
    rectHeight: 0.2,
    maxWidthMm: 300,
    maxHeightMm: 100,
  };

  const slot: PrintTemplateSlot = {
    placement: 'backTop',
    element: 'text',
    maxChars: 12,
    fontKey: 'block',
    plotFoilId: 3,
    fill: 'member',
    fixedText: null,
    fixedLogoId: null,
    boxLeft: 0,
    boxTop: 0,
    boxWidth: 1,
    boxHeight: 1,
  };

  const shop = (overrides: Partial<ClothingShopArticle>): FreshArticle =>
    found(
      hoodie(
        {
          isPersonalisable: true,
          isPersonalisationOffered: true,
          printAreas: [area],
          templates: [{ printTemplateId: 2, name: 'Name', slots: [slot] }],
          foils: [{ plotFoilId: 3, name: 'Weiß', colourHex: '#FFFFFF', material: 'flex' }],
          ...overrides,
        },
        [[10, 3900]],
      ),
    );

  it.each([
    { name: 'keeps a design that still fits', overrides: {}, layer: {}, standing: 'kept' },
    {
      name: 'asks again when its foil is no longer in stock',
      overrides: { foils: [] },
      layer: {},
      standing: 'redesign',
    },
    {
      name: 'asks again when its template is gone',
      overrides: { templates: [] },
      layer: {},
      standing: 'redesign',
    },
    {
      name: 'asks again when its template took another font',
      overrides: {
        templates: [
          { printTemplateId: 2, name: 'Name', slots: [{ ...slot, fontKey: 'clear' as const }] },
        ],
      },
      layer: {},
      standing: 'redesign',
    },
    {
      name: 'asks again when the fixed text of its template was changed',
      overrides: {
        templates: [
          {
            printTemplateId: 2,
            name: 'Name',
            slots: [{ ...slot, fill: 'fixed' as const, fixedText: 'FCC', maxChars: null }],
          },
        ],
      },
      layer: { text: 'FCC 1960' },
      standing: 'redesign',
    },
    {
      name: 'keeps the group name while the member belongs to the group',
      overrides: {
        ownGroups: [{ groupId: 7, name: 'Blaue Garde' }],
        templates: [
          {
            printTemplateId: 2,
            name: 'Name',
            slots: [{ ...slot, fill: 'groupName' as const, maxChars: null }],
          },
        ],
      },
      layer: { text: 'Blaue Garde' },
      standing: 'kept',
    },
    {
      name: 'asks again when the member has left the group it names',
      overrides: {
        templates: [
          {
            printTemplateId: 2,
            name: 'Name',
            slots: [{ ...slot, fill: 'groupName' as const, maxChars: null }],
          },
        ],
      },
      layer: { text: 'Blaue Garde' },
      standing: 'redesign',
    },
    {
      name: 'asks again when its template gained a second part on the same area',
      overrides: { templates: [{ printTemplateId: 2, name: 'Name', slots: [slot, slot] }] },
      layer: {},
      standing: 'redesign',
    },
    {
      name: 'asks again when the name is now too long for its template',
      overrides: {},
      layer: { text: 'MAXIMILIANE-SOPHIE' },
      standing: 'redesign',
    },
    {
      name: 'asks again when its print area is gone',
      overrides: { printAreas: [{ ...area, printAreaId: 5 }] },
      layer: {},
      standing: 'redesign',
    },
    {
      name: 'cannot be redesigned once personalisation is no longer offered',
      overrides: { isPersonalisationOffered: false },
      layer: {},
      standing: 'unavailable',
    },
  ])('$name', ({ overrides, layer, standing }) => {
    const summary = summaryOf([lineWith(textLayer(layer), 2)], shop(overrides));

    expect(summary.standings).toEqual([standing]);
    expect(summary.orderable.length).toBe(standing === 'kept' ? 1 : 0);
  });

  it('keeps a free design without a template while its foils and areas hold', () => {
    expect(summaryOf([lineWith(textLayer({}), null)], shop({ templates: [] })).standings).toEqual([
      'kept',
    ]);
  });

  const shopOffering = (offeredTemplateIds: readonly number[]): FreshArticle => {
    const fresh = shop({});

    return fresh.state === 'found' ? found(fresh.article, offeredTemplateIds) : fresh;
  };

  it.each([
    {
      name: 'reopens the template designer while the template is offered',
      fresh: shop({ foils: [] }),
      printTemplateId: 2,
      refused: [],
      redesignIn: 'template',
    },
    {
      name: 'opens the free designer once the template is no longer offered',
      fresh: shopOffering([]),
      printTemplateId: 2,
      refused: [],
      redesignIn: 'free',
    },
    {
      name: 'reopens the free designer for a free design',
      fresh: shop({ foils: [] }),
      printTemplateId: null,
      refused: [],
      redesignIn: 'free',
    },
    {
      name: 'reopens the template designer before its article is checked',
      fresh: null,
      printTemplateId: 2,
      refused: ['design:name'],
      redesignIn: 'template',
    },
  ])('$name', ({ fresh, printTemplateId, refused, redesignIn }) => {
    const reconciled = reconcileCart(
      [lineWith(textLayer({}), printTemplateId)],
      new Map(fresh === null ? [] : [[1, fresh]]),
      { logoIds: null, refusedLineKeys: new Set(refused) },
    );

    expect(reconciled.lines.map((entry) => [entry.standing, entry.redesignIn])).toEqual([
      ['redesign', redesignIn],
    ]);
  });

  it.each([
    { name: 'with its article at hand', fresh: shop({}) },
    { name: 'before its article is checked', fresh: null },
  ])('asks again for a design the order refused, $name', ({ fresh }) => {
    const summary = summaryOf([lineWith(textLayer({}), 2)], fresh, null, new Set(['design:name']));

    expect(summary).toEqual({ standings: ['redesign'], orderable: [], names: ['Vereinshoodie'] });
  });
});
