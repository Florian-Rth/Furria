import { z } from 'zod';
import { PrintLogoGroupSchema, PrintLogoSchema } from '@/features/print-logos/schemas';
import { PictureSchema } from '@/lib/api/schemas';
import {
  ClothingArticleKindSchema,
  ClothingAvailabilitySchema,
  ClothingCategorySchema,
  ClothingOrderLineStateSchema,
  ClothingOrderStatusSchema,
  ClothingSilhouetteSchema,
  ClothingSupplySchema,
} from './clothing-enums';
import {
  ClothingDesignSummarySchema,
  ClothingShopFoilSchema,
  ClothingShopTemplateSchema,
} from './design-schemas';
import { PlotFontSchema, PrintAreaSchema } from './print-schemas';

export const ClothingGroupSchema = z.object({
  groupId: z.int().positive(),
  name: z.string(),
});
export type ClothingGroup = z.infer<typeof ClothingGroupSchema>;

export const ClothingColourSchema = z.object({
  colourName: z.string(),
  colourHex: z.string(),
});
export type ClothingColour = z.infer<typeof ClothingColourSchema>;

export const ClothingCatalogueArticleSchema = z.object({
  clothingArticleId: z.int().positive(),
  name: z.string(),
  kind: ClothingArticleKindSchema,
  category: ClothingCategorySchema,
  silhouette: ClothingSilhouetteSchema,
  fromPriceCents: z.int().nonnegative(),
  isPersonalisable: z.boolean(),
  frontPhoto: PictureSchema.nullable(),
  colours: z.array(ClothingColourSchema),
  forGroups: z.array(ClothingGroupSchema),
});
export type ClothingCatalogueArticle = z.infer<typeof ClothingCatalogueArticleSchema>;

export const ClothingCatalogueSchema = z.object({
  articles: z.array(ClothingCatalogueArticleSchema),
});
export type ClothingCatalogue = z.infer<typeof ClothingCatalogueSchema>;

export const ClothingShopVariantSchema = z.object({
  clothingVariantId: z.int().positive(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  surchargeCents: z.int().nonnegative(),
  priceCents: z.int().nonnegative(),
  availability: ClothingAvailabilitySchema,
});
export type ClothingShopVariant = z.infer<typeof ClothingShopVariantSchema>;

export const ClothingShopBatchSchema = z.object({
  orderDeadline: z.iso.datetime({ offset: true }),
  expectedDeliveryText: z.string().nullable(),
});
export type ClothingShopBatch = z.infer<typeof ClothingShopBatchSchema>;

export const ClothingShopArticleSchema = z.object({
  clothingArticleId: z.int().positive(),
  name: z.string(),
  kind: ClothingArticleKindSchema,
  category: ClothingCategorySchema,
  silhouette: ClothingSilhouetteSchema,
  basePriceCents: z.int().nonnegative(),
  isPersonalisable: z.boolean(),
  isPersonalisationOffered: z.boolean(),
  frontPhoto: PictureSchema.nullable(),
  backPhoto: PictureSchema.nullable(),
  forGroups: z.array(ClothingGroupSchema),
  holdsOpenLoan: z.boolean(),
  variants: z.array(ClothingShopVariantSchema),
  batch: ClothingShopBatchSchema.nullable(),
  printAreas: z.array(PrintAreaSchema),
  templates: z.array(ClothingShopTemplateSchema),
  fixedLogos: z.array(PrintLogoSchema),
  ownGroups: z.array(PrintLogoGroupSchema),
  foils: z.array(ClothingShopFoilSchema),
  plotFonts: z.array(PlotFontSchema),
});
export type ClothingShopArticle = z.infer<typeof ClothingShopArticleSchema>;

export const MyClothingOrderLineSchema = z.object({
  clothingOrderLineId: z.int().positive(),
  clothingArticleId: z.int().positive(),
  articleName: z.string(),
  kind: ClothingArticleKindSchema,
  silhouette: ClothingSilhouetteSchema,
  frontPhoto: PictureSchema.nullable(),
  clothingVariantId: z.int().positive(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  unitPriceCents: z.int().nonnegative(),
  printPriceCents: z.int().nonnegative(),
  design: ClothingDesignSummarySchema.nullable(),
  supply: ClothingSupplySchema,
  state: ClothingOrderLineStateSchema,
  isReady: z.boolean(),
  isCancellableByMember: z.boolean(),
  readyAt: z.iso.datetime({ offset: true }).nullable(),
  cancelledAt: z.iso.datetime({ offset: true }).nullable(),
  isCancelledByMe: z.boolean(),
  handedOutAt: z.iso.datetime({ offset: true }).nullable(),
});
export type MyClothingOrderLine = z.infer<typeof MyClothingOrderLineSchema>;

export const MyClothingOrderSchema = z.object({
  clothingOrderId: z.int().positive(),
  placedAt: z.iso.datetime({ offset: true }),
  status: ClothingOrderStatusSchema,
  totalCents: z.int().nonnegative(),
  paidCents: z.int().nonnegative(),
  owedCents: z.int(),
  lines: z.array(MyClothingOrderLineSchema),
});
export type MyClothingOrder = z.infer<typeof MyClothingOrderSchema>;

export const MyClothingLoanSchema = z.object({
  clothingLoanId: z.int().positive(),
  clothingArticleId: z.int().positive(),
  articleName: z.string(),
  silhouette: ClothingSilhouetteSchema,
  frontPhoto: PictureSchema.nullable(),
  clothingVariantId: z.int().positive(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  sinceOn: z.iso.date(),
});
export type MyClothingLoan = z.infer<typeof MyClothingLoanSchema>;

export const MyClothingOrdersSchema = z.object({
  orders: z.array(MyClothingOrderSchema),
  myLoans: z.array(MyClothingLoanSchema),
});
export type MyClothingOrders = z.infer<typeof MyClothingOrdersSchema>;

export const MyClothingOrderResponseSchema = z.object({ order: MyClothingOrderSchema });
export type MyClothingOrderResponse = z.infer<typeof MyClothingOrderResponseSchema>;

export const PlacedClothingOrderSchema = z.object({ clothingOrderId: z.int().positive() });
export type PlacedClothingOrder = z.infer<typeof PlacedClothingOrderSchema>;

export const ClothingDesignerSearchSchema = z.object({
  variant: z.coerce.number().int().positive().optional().catch(undefined),
  redo: z.string().min(1).optional().catch(undefined),
});
export type ClothingDesignerSearch = z.infer<typeof ClothingDesignerSearchSchema>;
