import { refusalMessageOf } from '@furria/api-client';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { PRINT_LOGO_CHANGES } from '@/features/print-logos/api';
import type { CreatedPrintLogo, PrintLogos } from '@/features/print-logos/schemas';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { isNotFoundError } from '@/lib/query-error';
import { toWriteErrorMessage } from '@/lib/write-error';
import type { FreshArticle } from './cart-reconcile';
import { clearCart } from './cart-store';
import type {
  ClothingDesignData,
  ClothingDesignDocumentResponse,
  ClothingDesignQuote,
} from './design-schemas';
import { ClothingDesignDataSchema } from './design-schemas';
import type { ClothingOrderBody, MyClothingLineRef, MyPrintLogoBody } from './requests';
import {
  requestClothingArticle,
  requestClothingCatalogue,
  requestClothingDesignQuote,
  requestClothingOrder,
  requestClothingOrderLineCancel,
  requestMyClothingOrder,
  requestMyClothingOrders,
  requestMyLineDesign,
  requestMyPrintLogoCreation,
  requestMyPrintLogoHiding,
  requestMyPrintLogos,
} from './requests';
import type {
  ClothingCatalogue,
  ClothingShopArticle,
  MyClothingOrderResponse,
  MyClothingOrders,
  PlacedClothingOrder,
} from './schemas';
import { offeredTemplatesOf } from './template-design';

const ORDER_CHANGES = ['clothingOrder', 'clothingStock'] as const;
const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const HEX = 16;
const NO_DESIGN: ClothingDesignData = { printTemplateId: null, areas: [] };

const designFingerprintOf = (designKey: string | null): string => {
  if (designKey === null) {
    return '';
  }
  let hash = FNV_OFFSET;
  for (let index = 0; index < designKey.length; index += 1) {
    hash = Math.imul(hash ^ designKey.charCodeAt(index), FNV_PRIME) >>> 0;
  }

  return `${designKey.length}:${hash.toString(HEX)}`;
};

const designOfKey = (designKey: string | null): ClothingDesignData =>
  designKey === null ? NO_DESIGN : ClothingDesignDataSchema.parse(JSON.parse(designKey));

export const useClothingCatalogueQuery = (): UseQueryResult<ClothingCatalogue, Error> =>
  useQuery({
    queryKey: queryKeys.clothingCatalogue,
    queryFn: () => withFreshAccessToken(requestClothingCatalogue),
  });

export const useClothingArticleQuery = (
  clothingArticleId: number | null,
): UseQueryResult<ClothingShopArticle, Error> =>
  useQuery({
    queryKey: queryKeys.clothingArticle(clothingArticleId),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestClothingArticle(clothingArticleId ?? 0, accessToken),
      ),
    enabled: clothingArticleId !== null,
  });

const freshArticleOf = (result: UseQueryResult<ClothingShopArticle, Error>): FreshArticle => {
  if (result.data !== undefined) {
    const offeredTemplateIds = new Set(
      offeredTemplatesOf(result.data).map((template) => template.printTemplateId),
    );

    return { state: 'found', article: result.data, offeredTemplateIds };
  }

  return isNotFoundError(result.error) ? { state: 'gone' } : { state: 'unknown' };
};

export interface FreshCartArticles {
  articles: ReadonlyMap<number, FreshArticle>;
  checking: boolean;
}

export const useFreshCartArticles = (clothingArticleIds: readonly number[]): FreshCartArticles =>
  useQueries({
    queries: clothingArticleIds.map((clothingArticleId) => ({
      queryKey: queryKeys.clothingArticle(clothingArticleId),
      queryFn: () =>
        withFreshAccessToken((accessToken) =>
          requestClothingArticle(clothingArticleId, accessToken),
        ),
    })),
    combine: (results) => {
      const articles = new Map<number, FreshArticle>();
      results.forEach((result, index) => {
        const clothingArticleId = clothingArticleIds[index];
        if (clothingArticleId !== undefined) {
          articles.set(clothingArticleId, freshArticleOf(result));
        }
      });
      return { articles, checking: results.some((result) => result.isPending) };
    },
  });

export const useMyClothingOrdersQuery = (): UseQueryResult<MyClothingOrders, Error> =>
  useQuery({
    queryKey: queryKeys.myClothingOrders,
    queryFn: () => withFreshAccessToken(requestMyClothingOrders),
  });

export const useMyClothingOrderQuery = (
  clothingOrderId: number | null,
): UseQueryResult<MyClothingOrderResponse, Error> =>
  useQuery({
    queryKey: queryKeys.myClothingOrder(clothingOrderId),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestMyClothingOrder(clothingOrderId ?? 0, accessToken),
      ),
    enabled: clothingOrderId !== null,
  });

export const useClothingOrderPlacement = (
  accountId: number | null,
): UseMutationResult<PlacedClothingOrder, Error, ClothingOrderBody> =>
  useApiMutation({
    request: requestClothingOrder,
    changes: ORDER_CHANGES,
    notice: {
      failure: (error) => (refusalMessageOf(error) === null ? toWriteErrorMessage(error) : null),
    },
    afterSuccess: () => {
      if (accountId !== null) {
        clearCart(accountId);
      }
    },
  });

export const useClothingOrderLineCancel = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestClothingOrderLineCancel,
    changes: ORDER_CHANGES,
    notice: { failure: (error) => toWriteErrorMessage(error) },
  });

export const useClothingDesignQuoteQuery = (
  clothingArticleId: number,
  designKey: string | null,
): UseQueryResult<ClothingDesignQuote, Error> =>
  useQuery({
    queryKey: queryKeys.clothingDesignQuote(clothingArticleId, designFingerprintOf(designKey)),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestClothingDesignQuote(
          { clothingArticleId, design: designOfKey(designKey) },
          accessToken,
        ),
      ),
    enabled: designKey !== null,
    placeholderData: keepPreviousData,
    retry: false,
  });

export const useMyPrintLogosQuery = (enabled: boolean): UseQueryResult<PrintLogos, Error> =>
  useQuery({
    queryKey: queryKeys.myPrintLogos,
    queryFn: () => withFreshAccessToken(requestMyPrintLogos),
    enabled,
  });

export const useMyPrintLogoCreation = (): UseMutationResult<
  CreatedPrintLogo,
  Error,
  MyPrintLogoBody
> =>
  useApiMutation({
    request: requestMyPrintLogoCreation,
    changes: PRINT_LOGO_CHANGES,
    notice: { failure: (error) => toWriteErrorMessage(error) },
  });

export const useMyPrintLogoHiding = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestMyPrintLogoHiding,
    changes: PRINT_LOGO_CHANGES,
    notice: { failure: (error) => toWriteErrorMessage(error) },
  });

export const useMyLineDesignQuery = (
  ref: MyClothingLineRef,
): UseQueryResult<ClothingDesignDocumentResponse, Error> =>
  useQuery({
    queryKey: queryKeys.myClothingLineDesign(ref.clothingOrderLineId),
    queryFn: () => withFreshAccessToken((accessToken) => requestMyLineDesign(ref, accessToken)),
  });
