import type { JsonBody } from '@furria/api-client';
import type { KkCrop } from '@furria/ui/image-crop';
import type {
  ClothingArticleKind,
  ClothingCategory,
  ClothingSilhouette,
} from '@/features/clothing/clothing-enums';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type {
  ClothingArticleStock,
  ClothingAudience,
  ClothingBatch,
  ClothingBatches,
  ClothingHandOutResult,
  ClothingOrderFilter,
  ClothingPaymentResult,
  ClothingSupplierList,
  CreatedClothingArticle,
  ManagedClothingArticle,
  ManagedClothingArticles,
  ManagedClothingLoansPage,
  ManagedClothingOrderResponse,
  ManagedClothingOrdersPage,
  OpenedClothingBatch,
  RecordedClothingLoan,
} from './schemas';
import {
  ClothingArticleStockSchema,
  ClothingBatchesSchema,
  ClothingBatchSchema,
  ClothingHandOutResultSchema,
  ClothingPaymentResultSchema,
  ClothingSupplierListSchema,
  CreatedClothingArticleSchema,
  ManagedClothingArticleSchema,
  ManagedClothingArticlesSchema,
  ManagedClothingLoansPageSchema,
  ManagedClothingOrderResponseSchema,
  ManagedClothingOrdersPageSchema,
  OpenedClothingBatchSchema,
  RecordedClothingLoanSchema,
} from './schemas';

const BASE = '/api/manage/clothing';

export type ClothingPhotoSide = 'front' | 'back';

const queryOf = (entries: Record<string, string | null>): string => {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(entries)) {
    if (value !== null) {
      params.set(name, value);
    }
  }

  return params.toString();
};

const PAGED_ORDER_FILTERS: ReadonlySet<ClothingOrderFilter> = new Set(['handedOut', 'cancelled']);

export const isPagedOrderFilter = (filter: ClothingOrderFilter): boolean =>
  PAGED_ORDER_FILTERS.has(filter);

export interface ClothingOrdersPageQuery {
  filter: ClothingOrderFilter;
  cursor: string | null;
}

export const requestManagedClothingOrders = (
  query: ClothingOrdersPageQuery,
  accessToken: string,
): Promise<ManagedClothingOrdersPage> =>
  apiFetch(`${BASE}/orders?${queryOf({ filter: query.filter, cursor: query.cursor })}`, {
    schema: ManagedClothingOrdersPageSchema,
    accessToken,
  });

export const requestManagedClothingOrder = (
  clothingOrderId: number,
  accessToken: string,
): Promise<ManagedClothingOrderResponse> =>
  apiFetch(`${BASE}/orders/${clothingOrderId}`, {
    schema: ManagedClothingOrderResponseSchema,
    accessToken,
  });

export interface ClothingLinesHandOutBody {
  clothingOrderId: number;
  clothingOrderLineIds: readonly number[];
}

export const requestClothingLinesHandOut = (
  body: ClothingLinesHandOutBody,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/orders/${body.clothingOrderId}/hand-out`, {
    method: 'POST',
    body: { clothingOrderLineIds: [...body.clothingOrderLineIds] },
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingPaymentBody {
  clothingOrderId: number;
  amountCents: number;
  requestKey: string;
}

export const requestClothingPayment = (
  body: ClothingPaymentBody,
  accessToken: string,
): Promise<ClothingPaymentResult> =>
  apiFetch(`${BASE}/orders/${body.clothingOrderId}/payments`, {
    method: 'POST',
    body: { amountCents: body.amountCents, requestKey: body.requestKey },
    schema: ClothingPaymentResultSchema,
    accessToken,
  });

export const requestClothingPaymentUndo = (
  clothingPaymentId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/payments/${clothingPaymentId}/undo`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export const requestManagedLineCancel = (
  clothingOrderLineId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/order-lines/${clothingOrderLineId}/cancel`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingHandOutBody {
  personId: number;
  clothingVariantIds: readonly number[];
  paidCents: number | null;
  requestKey: string;
}

export const requestClothingHandOut = (
  body: ClothingHandOutBody,
  accessToken: string,
): Promise<ClothingHandOutResult> =>
  apiFetch(`${BASE}/hand-outs`, {
    method: 'POST',
    body: {
      personId: body.personId,
      requestKey: body.requestKey,
      lines: body.clothingVariantIds.map((clothingVariantId) => ({ clothingVariantId })),
      paidCents: body.paidCents,
    },
    schema: ClothingHandOutResultSchema,
    accessToken,
  });

export const requestManagedClothingArticles = (
  accessToken: string,
): Promise<ManagedClothingArticles> =>
  apiFetch(`${BASE}/articles`, { schema: ManagedClothingArticlesSchema, accessToken });

export const requestManagedClothingArticle = (
  clothingArticleId: number,
  accessToken: string,
): Promise<ManagedClothingArticle> =>
  apiFetch(`${BASE}/articles/${clothingArticleId}`, {
    schema: ManagedClothingArticleSchema,
    accessToken,
  });

export interface ClothingArticleFields {
  name: string;
  kind: ClothingArticleKind;
  category: ClothingCategory;
  basePriceCents: number;
  silhouette: ClothingSilhouette;
  isPersonalisable: boolean;
  audience: ClothingAudience;
  groupIds: readonly number[];
}

const articleBodyOf = (fields: ClothingArticleFields): JsonBody => ({
  name: fields.name,
  kind: fields.kind,
  category: fields.category,
  basePriceCents: fields.basePriceCents,
  silhouette: fields.silhouette,
  isPersonalisable: fields.isPersonalisable,
  audience: fields.audience,
  groupIds: [...fields.groupIds],
});

export const requestClothingArticleCreation = (
  fields: ClothingArticleFields,
  accessToken: string,
): Promise<CreatedClothingArticle> =>
  apiFetch(`${BASE}/articles`, {
    method: 'POST',
    body: articleBodyOf(fields),
    schema: CreatedClothingArticleSchema,
    accessToken,
  });

export interface ClothingArticleChange {
  clothingArticleId: number;
  fields: ClothingArticleFields;
}

export const requestClothingArticleChange = (
  change: ClothingArticleChange,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/articles/${change.clothingArticleId}`, {
    method: 'PUT',
    body: articleBodyOf(change.fields),
    schema: NoContentSchema,
    accessToken,
  });

export const requestClothingArticleArchive = (
  clothingArticleId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/articles/${clothingArticleId}/archive`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export const requestClothingArticleRestore = (
  clothingArticleId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/articles/${clothingArticleId}/restore`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingVariantData {
  clothingVariantId: number | null;
  colourName: string;
  colourHex: string;
  size: string;
  surchargeCents: number;
  isActive: boolean;
}

export interface ClothingVariantsBody {
  clothingArticleId: number;
  variantsVersion: number;
  variants: readonly ClothingVariantData[];
}

export const requestClothingVariants = (
  body: ClothingVariantsBody,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/articles/${body.clothingArticleId}/variants`, {
    method: 'PUT',
    body: {
      variantsVersion: body.variantsVersion,
      variants: body.variants.map((variant) => ({ ...variant })),
    },
    schema: NoContentSchema,
    accessToken,
  });

export const clothingPhotoPathOf = (clothingArticleId: number, side: ClothingPhotoSide): string =>
  `${BASE}/articles/${clothingArticleId}/photos/${side}`;

export interface ClothingPhotoCrop {
  clothingArticleId: number;
  side: ClothingPhotoSide;
  crop: KkCrop;
}

export const requestClothingPhotoCrop = (
  { clothingArticleId, side, crop }: ClothingPhotoCrop,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${clothingPhotoPathOf(clothingArticleId, side)}/crop`, {
    method: 'PUT',
    body: { left: crop.left, top: crop.top, width: crop.width, height: crop.height },
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingPhotoRef {
  clothingArticleId: number;
  side: ClothingPhotoSide;
}

export const requestClothingPhotoRemoval = (
  { clothingArticleId, side }: ClothingPhotoRef,
  accessToken: string,
): Promise<void> =>
  apiFetch(clothingPhotoPathOf(clothingArticleId, side), {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export const requestClothingArticleStock = (
  clothingArticleId: number,
  accessToken: string,
): Promise<ClothingArticleStock> =>
  apiFetch(`${BASE}/articles/${clothingArticleId}/stock`, {
    schema: ClothingArticleStockSchema,
    accessToken,
  });

export type ClothingStockAction = 'receipt' | 'count' | 'writeOff';

export interface ClothingStockBooking {
  clothingVariantId: number;
  action: ClothingStockAction;
  quantity: number;
}

const STOCK_PATHS: Record<ClothingStockAction, string> = {
  receipt: 'receipts',
  count: 'counts',
  writeOff: 'write-offs',
};

export const requestClothingStockBooking = (
  booking: ClothingStockBooking,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/variants/${booking.clothingVariantId}/${STOCK_PATHS[booking.action]}`, {
    method: 'POST',
    body:
      booking.action === 'count' ? { counted: booking.quantity } : { quantity: booking.quantity },
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingLoansPageQuery {
  groupId: number | null;
  toTakeBack: boolean;
  cursor: string | null;
}

export const requestManagedClothingLoans = (
  query: ClothingLoansPageQuery,
  accessToken: string,
): Promise<ManagedClothingLoansPage> =>
  apiFetch(
    `${BASE}/loans?${queryOf({
      groupId: query.groupId === null ? null : String(query.groupId),
      toTakeBack: query.toTakeBack ? 'true' : null,
      cursor: query.cursor,
    })}`,
    { schema: ManagedClothingLoansPageSchema, accessToken },
  );

export interface ClothingLoanBody {
  personId: number;
  clothingVariantId: number;
  sinceOn: string;
  requestKey: string;
}

export const requestClothingLoanRecord = (
  body: ClothingLoanBody,
  accessToken: string,
): Promise<RecordedClothingLoan> =>
  apiFetch(`${BASE}/loans`, {
    method: 'POST',
    body: { ...body },
    schema: RecordedClothingLoanSchema,
    accessToken,
  });

export type ClothingLoanEnding = 'return' | 'retire';

export interface ClothingLoanEnd {
  clothingLoanId: number;
  ending: ClothingLoanEnding;
}

export const requestClothingLoanEnd = (
  { clothingLoanId, ending }: ClothingLoanEnd,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/loans/${clothingLoanId}/${ending}`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export const requestClothingBatches = (accessToken: string): Promise<ClothingBatches> =>
  apiFetch(`${BASE}/batches`, { schema: ClothingBatchesSchema, accessToken });

export const requestClothingBatch = (
  clothingBatchId: number,
  accessToken: string,
): Promise<ClothingBatch> =>
  apiFetch(`${BASE}/batches/${clothingBatchId}`, { schema: ClothingBatchSchema, accessToken });

export const requestClothingSupplierList = (
  clothingBatchId: number,
  accessToken: string,
): Promise<ClothingSupplierList> =>
  apiFetch(`${BASE}/batches/${clothingBatchId}/supplier-list`, {
    schema: ClothingSupplierListSchema,
    accessToken,
  });

export interface ClothingBatchQuantity {
  clothingVariantId: number;
  quantity: number;
}

export interface ClothingBatchFields {
  title: string;
  orderDeadline: string;
  expectedDeliveryText: string | null;
  clothingArticleIds: readonly number[];
  stockQuantities: readonly ClothingBatchQuantity[];
}

const quantitiesBodyOf = (quantities: readonly ClothingBatchQuantity[]): JsonBody[] =>
  quantities.map((entry) => ({
    clothingVariantId: entry.clothingVariantId,
    quantity: entry.quantity,
  }));

const batchBodyOf = (fields: ClothingBatchFields): JsonBody => ({
  title: fields.title,
  orderDeadline: fields.orderDeadline,
  expectedDeliveryText: fields.expectedDeliveryText,
  clothingArticleIds: [...fields.clothingArticleIds],
  stockQuantities: quantitiesBodyOf(fields.stockQuantities),
});

export const requestClothingBatchOpening = (
  fields: ClothingBatchFields,
  accessToken: string,
): Promise<OpenedClothingBatch> =>
  apiFetch(`${BASE}/batches`, {
    method: 'POST',
    body: batchBodyOf(fields),
    schema: OpenedClothingBatchSchema,
    accessToken,
  });

export interface ClothingBatchChange {
  clothingBatchId: number;
  fields: ClothingBatchFields;
}

export const requestClothingBatchChange = (
  change: ClothingBatchChange,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/batches/${change.clothingBatchId}`, {
    method: 'PUT',
    body: batchBodyOf(change.fields),
    schema: NoContentSchema,
    accessToken,
  });

export type ClothingBatchStep = 'ordered' | 'cancel';

export interface ClothingBatchStepRequest {
  clothingBatchId: number;
  step: ClothingBatchStep;
}

export const requestClothingBatchStep = (
  { clothingBatchId, step }: ClothingBatchStepRequest,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/batches/${clothingBatchId}/${step}`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingBatchArrival {
  clothingBatchId: number;
  received: readonly ClothingBatchQuantity[];
}

export const requestClothingBatchArrival = (
  { clothingBatchId, received }: ClothingBatchArrival,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/batches/${clothingBatchId}/arrived`, {
    method: 'POST',
    body: { received: quantitiesBodyOf(received) },
    schema: NoContentSchema,
    accessToken,
  });
