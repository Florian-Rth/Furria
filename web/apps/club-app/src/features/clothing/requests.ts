import type { CreatedPrintLogo, PrintLogos } from '@/features/manage-clothing/print-schemas';
import { CreatedPrintLogoSchema, PrintLogosSchema } from '@/features/manage-clothing/print-schemas';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { CartOrderLine } from './cart';
import type {
  ClothingDesignData,
  ClothingDesignDocumentResponse,
  ClothingDesignQuote,
} from './design-schemas';
import { ClothingDesignDocumentResponseSchema, ClothingDesignQuoteSchema } from './design-schemas';
import type { PrintLogoKind } from './print-schemas';
import type {
  ClothingCatalogue,
  ClothingShopArticle,
  MyClothingOrderResponse,
  MyClothingOrders,
  PlacedClothingOrder,
} from './schemas';
import {
  ClothingCatalogueSchema,
  ClothingShopArticleSchema,
  MyClothingOrderResponseSchema,
  MyClothingOrdersSchema,
  PlacedClothingOrderSchema,
} from './schemas';

export const requestClothingCatalogue = (accessToken: string): Promise<ClothingCatalogue> =>
  apiFetch('/api/clothing/catalogue', { schema: ClothingCatalogueSchema, accessToken });

export const requestClothingArticle = (
  clothingArticleId: number,
  accessToken: string,
): Promise<ClothingShopArticle> =>
  apiFetch(`/api/clothing/articles/${clothingArticleId}`, {
    schema: ClothingShopArticleSchema,
    accessToken,
  });

export const requestMyClothingOrders = (accessToken: string): Promise<MyClothingOrders> =>
  apiFetch('/api/clothing/orders', { schema: MyClothingOrdersSchema, accessToken });

export const requestMyClothingOrder = (
  clothingOrderId: number,
  accessToken: string,
): Promise<MyClothingOrderResponse> =>
  apiFetch(`/api/clothing/orders/${clothingOrderId}`, {
    schema: MyClothingOrderResponseSchema,
    accessToken,
  });

export interface ClothingOrderBody {
  requestKey: string;
  lines: readonly CartOrderLine[];
}

export const requestClothingOrder = (
  body: ClothingOrderBody,
  accessToken: string,
): Promise<PlacedClothingOrder> =>
  apiFetch('/api/clothing/orders', {
    method: 'POST',
    body: {
      requestKey: body.requestKey,
      lines: body.lines.map((line) => ({
        clothingVariantId: line.clothingVariantId,
        quantity: line.quantity,
        design: line.design,
      })),
    },
    schema: PlacedClothingOrderSchema,
    accessToken,
  });

export const requestClothingOrderLineCancel = (
  clothingOrderLineId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/clothing/order-lines/${clothingOrderLineId}/cancel`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export interface ClothingDesignQuoteBody {
  clothingArticleId: number;
  design: ClothingDesignData;
}

export const requestClothingDesignQuote = (
  body: ClothingDesignQuoteBody,
  accessToken: string,
): Promise<ClothingDesignQuote> =>
  apiFetch('/api/clothing/designs/quote', {
    method: 'POST',
    body: { clothingArticleId: body.clothingArticleId, design: body.design },
    schema: ClothingDesignQuoteSchema,
    accessToken,
  });

export const requestMyPrintLogos = (accessToken: string): Promise<PrintLogos> =>
  apiFetch('/api/clothing/logos', { schema: PrintLogosSchema, accessToken });

export interface MyPrintLogoBody {
  name: string;
  kind: PrintLogoKind;
  svgMarkup: string | null;
}

export const requestMyPrintLogoCreation = (
  body: MyPrintLogoBody,
  accessToken: string,
): Promise<CreatedPrintLogo> =>
  apiFetch('/api/clothing/logos', {
    method: 'POST',
    body: { name: body.name, kind: body.kind, svgMarkup: body.svgMarkup },
    schema: CreatedPrintLogoSchema,
    accessToken,
  });

export const requestMyPrintLogoHiding = (printLogoId: number, accessToken: string): Promise<void> =>
  apiFetch(`/api/clothing/logos/${printLogoId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export interface MyClothingLineRef {
  clothingOrderId: number;
  clothingOrderLineId: number;
}

export const requestMyLineDesign = (
  ref: MyClothingLineRef,
  accessToken: string,
): Promise<ClothingDesignDocumentResponse> =>
  apiFetch(`/api/clothing/orders/${ref.clothingOrderId}/lines/${ref.clothingOrderLineId}/design`, {
    schema: ClothingDesignDocumentResponseSchema,
    accessToken,
  });
