import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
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

export interface ClothingOrderLineBody {
  clothingVariantId: number;
  quantity: number;
}

export interface ClothingOrderBody {
  requestKey: string;
  lines: readonly ClothingOrderLineBody[];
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
