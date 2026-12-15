import { refusalMessageOf } from '@furria/api-client';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { isNotFoundError } from '@/lib/query-error';
import { toWriteErrorMessage } from '@/lib/write-error';
import type { FreshArticle } from './cart-reconcile';
import { clearCart } from './cart-store';
import type { ClothingOrderBody } from './requests';
import {
  requestClothingArticle,
  requestClothingCatalogue,
  requestClothingOrder,
  requestClothingOrderLineCancel,
  requestMyClothingOrder,
  requestMyClothingOrders,
} from './requests';
import type {
  ClothingCatalogue,
  ClothingShopArticle,
  MyClothingOrderResponse,
  MyClothingOrders,
  PlacedClothingOrder,
} from './schemas';

const ORDER_CHANGES = ['clothingOrder', 'clothingStock'] as const;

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
    return { state: 'found', article: result.data };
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
