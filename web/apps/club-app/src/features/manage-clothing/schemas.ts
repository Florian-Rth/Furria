import { z } from 'zod';
import {
  ClothingArticleKindSchema,
  ClothingCategorySchema,
  ClothingOrderLineStateSchema,
  ClothingOrderStatusSchema,
  ClothingSilhouetteSchema,
  ClothingSupplySchema,
} from '@/features/clothing/clothing-enums';
import { ClothingDesignSummarySchema } from '@/features/clothing/design-schemas';
import { PrintAreaSchema } from '@/features/clothing/print-schemas';
import { ClothingGroupSchema } from '@/features/clothing/schemas';
import { PictureEditingSchema, PictureSchema } from '@/lib/api/schemas';

const MomentSchema = z.iso.datetime({ offset: true });

export const ClothingAudienceSchema = z.enum(['allMembers', 'groups']);
export type ClothingAudience = z.infer<typeof ClothingAudienceSchema>;

export const ClothingOrderFilterSchema = z.enum([
  'open',
  'waiting',
  'ready',
  'toPrint',
  'handedOut',
  'cancelled',
]);
export type ClothingOrderFilter = z.infer<typeof ClothingOrderFilterSchema>;

export const ClothingHubSearchSchema = z.object({
  filter: ClothingOrderFilterSchema.optional().catch(undefined),
  toTakeBack: z.boolean().optional().catch(undefined),
  groupId: z.coerce.number().int().positive().optional().catch(undefined),
});
export type ClothingHubSearch = z.infer<typeof ClothingHubSearchSchema>;

export const ClothingPersonSchema = z.object({
  personId: z.int().positive(),
  firstName: z.string(),
  lastName: z.string(),
});
export type ClothingPerson = z.infer<typeof ClothingPersonSchema>;

export const ManagedClothingOrderLineSchema = z.object({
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
  plotStartedAt: MomentSchema.nullable(),
  printedAt: MomentSchema.nullable(),
  supply: ClothingSupplySchema,
  state: ClothingOrderLineStateSchema,
  isReady: z.boolean(),
  isCancellableByMember: z.boolean(),
  readyAt: MomentSchema.nullable(),
  cancelledAt: MomentSchema.nullable(),
  cancelledBy: ClothingPersonSchema.nullable(),
  handedOutAt: MomentSchema.nullable(),
  handedOutBy: ClothingPersonSchema.nullable(),
});
export type ManagedClothingOrderLine = z.infer<typeof ManagedClothingOrderLineSchema>;

export const ClothingPaymentSchema = z.object({
  clothingPaymentId: z.int().positive(),
  amountCents: z.int().positive(),
  bookedAt: MomentSchema,
  bookedBy: ClothingPersonSchema.nullable(),
  undoneAt: MomentSchema.nullable(),
  undoneBy: ClothingPersonSchema.nullable(),
});
export type ClothingPayment = z.infer<typeof ClothingPaymentSchema>;

export const ManagedClothingOrderSchema = z.object({
  clothingOrderId: z.int().positive(),
  person: ClothingPersonSchema.nullable(),
  placedBy: ClothingPersonSchema.nullable(),
  placedAt: MomentSchema,
  status: ClothingOrderStatusSchema,
  totalCents: z.int().nonnegative(),
  paidCents: z.int().nonnegative(),
  owedCents: z.int(),
  payments: z.array(ClothingPaymentSchema),
  lines: z.array(ManagedClothingOrderLineSchema),
});
export type ManagedClothingOrder = z.infer<typeof ManagedClothingOrderSchema>;

export const ManagedClothingOrdersPageSchema = z.object({
  orders: z.array(ManagedClothingOrderSchema),
  nextCursor: z.string().nullable(),
});
export type ManagedClothingOrdersPage = z.infer<typeof ManagedClothingOrdersPageSchema>;

export const ManagedClothingOrderResponseSchema = z.object({ order: ManagedClothingOrderSchema });
export type ManagedClothingOrderResponse = z.infer<typeof ManagedClothingOrderResponseSchema>;

export const ClothingHandOutResultSchema = z.object({ clothingOrderId: z.int().positive() });
export type ClothingHandOutResult = z.infer<typeof ClothingHandOutResultSchema>;

export const ClothingPaymentResultSchema = z.object({ clothingPaymentId: z.int().positive() });
export type ClothingPaymentResult = z.infer<typeof ClothingPaymentResultSchema>;

export const ManagedClothingArticleSummarySchema = z.object({
  clothingArticleId: z.int().positive(),
  name: z.string(),
  kind: ClothingArticleKindSchema,
  category: ClothingCategorySchema,
  silhouette: ClothingSilhouetteSchema,
  basePriceCents: z.int().nonnegative(),
  audience: ClothingAudienceSchema,
  groups: z.array(ClothingGroupSchema),
  frontPhoto: PictureSchema.nullable(),
  variantCount: z.int().nonnegative(),
  activeVariantCount: z.int().nonnegative(),
  archivedAt: MomentSchema.nullable(),
  audienceGone: z.boolean(),
});
export type ManagedClothingArticleSummary = z.infer<typeof ManagedClothingArticleSummarySchema>;

export const ManagedClothingArticlesSchema = z.object({
  articles: z.array(ManagedClothingArticleSummarySchema),
});
export type ManagedClothingArticles = z.infer<typeof ManagedClothingArticlesSchema>;

export const ManagedClothingVariantSchema = z.object({
  clothingVariantId: z.int().positive(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  surchargeCents: z.int().nonnegative(),
  isActive: z.boolean(),
  isReferenced: z.boolean(),
});
export type ManagedClothingVariant = z.infer<typeof ManagedClothingVariantSchema>;

export const ManagedClothingArticleSchema = z.object({
  clothingArticleId: z.int().positive(),
  name: z.string(),
  kind: ClothingArticleKindSchema,
  category: ClothingCategorySchema,
  basePriceCents: z.int().nonnegative(),
  silhouette: ClothingSilhouetteSchema,
  isPersonalisable: z.boolean(),
  audience: ClothingAudienceSchema,
  groups: z.array(ClothingGroupSchema),
  frontPhoto: PictureEditingSchema.nullable(),
  backPhoto: PictureEditingSchema.nullable(),
  variants: z.array(ManagedClothingVariantSchema),
  archivedAt: MomentSchema.nullable(),
  audienceGone: z.boolean(),
  variantsVersion: z.int(),
  printAreas: z.array(PrintAreaSchema),
});
export type ManagedClothingArticle = z.infer<typeof ManagedClothingArticleSchema>;

export const CreatedClothingArticleSchema = z.object({ clothingArticleId: z.int().positive() });
export type CreatedClothingArticle = z.infer<typeof CreatedClothingArticleSchema>;

export const ClothingVariantStockSchema = z.object({
  clothingVariantId: z.int().positive(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  isActive: z.boolean(),
  onHand: z.int(),
  reserved: z.int().nonnegative(),
  free: z.int(),
  waiting: z.int().nonnegative(),
  inBatch: z.int().nonnegative(),
});
export type ClothingVariantStock = z.infer<typeof ClothingVariantStockSchema>;

export const ClothingArticleStockSchema = z.object({
  clothingArticleId: z.int().positive(),
  name: z.string(),
  variants: z.array(ClothingVariantStockSchema),
});
export type ClothingArticleStock = z.infer<typeof ClothingArticleStockSchema>;

export const ManagedClothingLoanSchema = z.object({
  clothingLoanId: z.int().positive(),
  holder: ClothingPersonSchema.nullable(),
  clothingArticleId: z.int().positive(),
  articleName: z.string(),
  silhouette: ClothingSilhouetteSchema,
  frontPhoto: PictureSchema.nullable(),
  clothingVariantId: z.int().positive(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  sinceOn: z.iso.date(),
  clothingOrderLineId: z.int().positive().nullable(),
  holderIsActiveInClub: z.boolean(),
  isToTakeBack: z.boolean(),
});
export type ManagedClothingLoan = z.infer<typeof ManagedClothingLoanSchema>;

export const ManagedClothingLoansPageSchema = z.object({
  loans: z.array(ManagedClothingLoanSchema),
  nextCursor: z.string().nullable(),
});
export type ManagedClothingLoansPage = z.infer<typeof ManagedClothingLoansPageSchema>;

export const RecordedClothingLoanSchema = z.object({ clothingLoanId: z.int().positive() });
export type RecordedClothingLoan = z.infer<typeof RecordedClothingLoanSchema>;

export const ClothingBatchStateSchema = z.enum(['open', 'ordered', 'arrived', 'cancelled']);
export type ClothingBatchState = z.infer<typeof ClothingBatchStateSchema>;

const ClothingBatchFactsSchema = z.object({
  clothingBatchId: z.int().positive(),
  title: z.string(),
  orderDeadline: MomentSchema,
  expectedDeliveryText: z.string().nullable(),
  state: ClothingBatchStateSchema,
  isClosed: z.boolean(),
  openedAt: MomentSchema,
  orderedAt: MomentSchema.nullable(),
  arrivedAt: MomentSchema.nullable(),
  cancelledAt: MomentSchema.nullable(),
  lineCount: z.int().nonnegative(),
});

export const ClothingBatchSummarySchema = ClothingBatchFactsSchema.extend({
  articleCount: z.int().nonnegative(),
});
export type ClothingBatchSummary = z.infer<typeof ClothingBatchSummarySchema>;

export const ClothingBatchesSchema = z.object({
  open: ClothingBatchSummarySchema.nullable(),
  history: z.array(ClothingBatchSummarySchema),
});
export type ClothingBatches = z.infer<typeof ClothingBatchesSchema>;

export const ClothingBatchArticleSchema = z.object({
  clothingArticleId: z.int().positive(),
  name: z.string(),
  isArchived: z.boolean(),
});
export type ClothingBatchArticle = z.infer<typeof ClothingBatchArticleSchema>;

export const ClothingBatchVariantSchema = z.object({
  clothingVariantId: z.int().positive(),
  clothingArticleId: z.int().positive(),
  articleName: z.string(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  isActive: z.boolean(),
  lineCount: z.int().nonnegative(),
  openLineCount: z.int().nonnegative(),
  stockQuantity: z.int().nonnegative(),
  total: z.int().nonnegative(),
  receivedQuantity: z.int().nonnegative(),
});
export type ClothingBatchVariant = z.infer<typeof ClothingBatchVariantSchema>;

export const ClothingBatchSchema = ClothingBatchFactsSchema.extend({
  articles: z.array(ClothingBatchArticleSchema),
  variants: z.array(ClothingBatchVariantSchema),
  openDesignedLineCount: z.int().nonnegative(),
});
export type ClothingBatch = z.infer<typeof ClothingBatchSchema>;

export const ClothingSupplierRowSchema = z.object({
  clothingVariantId: z.int().positive(),
  clothingArticleId: z.int().positive(),
  articleName: z.string(),
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  lineCount: z.int().nonnegative(),
  stockQuantity: z.int().nonnegative(),
  total: z.int().nonnegative(),
});
export type ClothingSupplierRow = z.infer<typeof ClothingSupplierRowSchema>;

export const ClothingSupplierListSchema = z.object({
  clothingBatchId: z.int().positive(),
  title: z.string(),
  orderDeadline: MomentSchema,
  rows: z.array(ClothingSupplierRowSchema),
  total: z.int().nonnegative(),
});
export type ClothingSupplierList = z.infer<typeof ClothingSupplierListSchema>;

export const OpenedClothingBatchSchema = z.object({ clothingBatchId: z.int().positive() });
export type OpenedClothingBatch = z.infer<typeof OpenedClothingBatchSchema>;
