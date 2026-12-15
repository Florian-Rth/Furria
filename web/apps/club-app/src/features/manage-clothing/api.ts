import { refusalMessageOf } from '@furria/api-client';
import type {
  InfiniteData,
  QueryKey,
  UseInfiniteQueryResult,
  UseMutationResult,
  UseQueryResult,
} from '@tanstack/react-query';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { DomainChange } from '@/lib/query/reads';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import {
  ARCHIVED_NOTICE,
  CANCELLED_NOTICE,
  HANDED_OUT_NOTICE,
  LOAN_ENDED_NOTICES,
  LOAN_RECORDED_NOTICE,
  PAYMENT_UNDONE_NOTICE,
  paymentNoticeOf,
  RESTORED_NOTICE,
  SAVED_NOTICE,
  STOCK_NOTICES,
  VARIANTS_SAVED_NOTICE,
} from './clothing-hub-copy';
import type {
  ClothingArticleChange,
  ClothingArticleFields,
  ClothingHandOutBody,
  ClothingLinesHandOutBody,
  ClothingLoanBody,
  ClothingLoanEnd,
  ClothingPaymentBody,
  ClothingStockBooking,
  ClothingVariantsBody,
} from './requests';
import {
  requestClothingArticleArchive,
  requestClothingArticleChange,
  requestClothingArticleCreation,
  requestClothingArticleRestore,
  requestClothingArticleStock,
  requestClothingHandOut,
  requestClothingLinesHandOut,
  requestClothingLoanEnd,
  requestClothingLoanRecord,
  requestClothingPayment,
  requestClothingPaymentUndo,
  requestClothingStockBooking,
  requestClothingVariants,
  requestManagedClothingArticle,
  requestManagedClothingArticles,
  requestManagedClothingLoans,
  requestManagedClothingOrder,
  requestManagedClothingOrders,
  requestManagedLineCancel,
} from './requests';
import type {
  ClothingArticleStock,
  ClothingHandOutResult,
  ClothingOrderFilter,
  ClothingPaymentResult,
  CreatedClothingArticle,
  ManagedClothingArticle,
  ManagedClothingArticles,
  ManagedClothingLoansPage,
  ManagedClothingOrderResponse,
  ManagedClothingOrdersPage,
  RecordedClothingLoan,
} from './schemas';

type Cursor = string | null;

const FIRST_PAGE: Cursor = null;

const ORDER_CHANGES: readonly DomainChange[] = ['clothingOrder', 'clothingStock'];
const STOCK_CHANGES: readonly DomainChange[] = ['clothingStock', 'clothingOrder'];
const CATALOGUE_CHANGES: readonly DomainChange[] = ['clothingCatalogue'];
const LOAN_CHANGES: readonly DomainChange[] = ['clothingLoan', 'clothingStock', 'clothingOrder'];

export const failureNoticeOf = (error: Error): string | null =>
  refusalMessageOf(error) ?? toWriteErrorMessage(error);

const FAILURE = { failure: failureNoticeOf };

export const useManagedClothingQueueQuery = (
  filter: ClothingOrderFilter,
  enabled: boolean,
): UseQueryResult<ManagedClothingOrdersPage, Error> =>
  useQuery({
    queryKey: queryKeys.managedClothingOrders(filter),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestManagedClothingOrders({ filter, cursor: FIRST_PAGE }, accessToken),
      ),
    enabled,
  });

export const useManagedClothingHistoryQuery = (
  filter: ClothingOrderFilter,
  enabled: boolean,
): UseInfiniteQueryResult<InfiniteData<ManagedClothingOrdersPage, Cursor>, Error> =>
  useInfiniteQuery<
    ManagedClothingOrdersPage,
    Error,
    InfiniteData<ManagedClothingOrdersPage, Cursor>,
    QueryKey,
    Cursor
  >({
    queryKey: queryKeys.managedClothingOrders(filter),
    queryFn: ({ pageParam }) =>
      withFreshAccessToken((accessToken) =>
        requestManagedClothingOrders({ filter, cursor: pageParam }, accessToken),
      ),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (page) => page.nextCursor,
    enabled,
  });

export const useManagedClothingOrderQuery = (
  clothingOrderId: number | null,
): UseQueryResult<ManagedClothingOrderResponse, Error> =>
  useQuery({
    queryKey: queryKeys.managedClothingOrder(clothingOrderId),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestManagedClothingOrder(clothingOrderId ?? 0, accessToken),
      ),
    enabled: clothingOrderId !== null,
  });

export const useManagedClothingArticlesQuery = (
  enabled: boolean,
): UseQueryResult<ManagedClothingArticles, Error> =>
  useQuery({
    queryKey: queryKeys.managedClothingArticles,
    queryFn: () => withFreshAccessToken(requestManagedClothingArticles),
    enabled,
  });

export const useManagedClothingArticleQuery = (
  clothingArticleId: number | null,
): UseQueryResult<ManagedClothingArticle, Error> =>
  useQuery({
    queryKey: queryKeys.managedClothingArticle(clothingArticleId),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestManagedClothingArticle(clothingArticleId ?? 0, accessToken),
      ),
    enabled: clothingArticleId !== null,
  });

export const useClothingArticleStockQuery = (
  clothingArticleId: number | null,
): UseQueryResult<ClothingArticleStock, Error> =>
  useQuery({
    queryKey: queryKeys.clothingArticleStock(clothingArticleId),
    queryFn: () =>
      withFreshAccessToken((accessToken) =>
        requestClothingArticleStock(clothingArticleId ?? 0, accessToken),
      ),
    enabled: clothingArticleId !== null,
  });

export const useManagedClothingLoansQuery = (
  groupId: number | null,
  toTakeBack: boolean,
  enabled: boolean,
): UseInfiniteQueryResult<InfiniteData<ManagedClothingLoansPage, Cursor>, Error> =>
  useInfiniteQuery<
    ManagedClothingLoansPage,
    Error,
    InfiniteData<ManagedClothingLoansPage, Cursor>,
    QueryKey,
    Cursor
  >({
    queryKey: queryKeys.managedClothingLoans(groupId, toTakeBack),
    queryFn: ({ pageParam }) =>
      withFreshAccessToken((accessToken) =>
        requestManagedClothingLoans({ groupId, toTakeBack, cursor: pageParam }, accessToken),
      ),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (page) => page.nextCursor,
    enabled,
  });

export const useClothingLinesHandOut = (): UseMutationResult<
  void,
  Error,
  ClothingLinesHandOutBody
> =>
  useApiMutation({
    request: requestClothingLinesHandOut,
    changes: [...ORDER_CHANGES, 'clothingLoan'],
    notice: { ...FAILURE, success: () => HANDED_OUT_NOTICE },
  });

export const useClothingQueueHandOut = (): UseMutationResult<
  void,
  Error,
  ClothingLinesHandOutBody
> =>
  useApiMutation({
    request: requestClothingLinesHandOut,
    changes: [...ORDER_CHANGES, 'clothingLoan'],
    notice: FAILURE,
  });

export const useClothingPayment = (): UseMutationResult<
  ClothingPaymentResult,
  Error,
  ClothingPaymentBody
> =>
  useApiMutation({
    request: requestClothingPayment,
    changes: ORDER_CHANGES,
    notice: { ...FAILURE, success: (body) => paymentNoticeOf(body.amountCents) },
  });

export const useClothingPaymentUndo = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestClothingPaymentUndo,
    changes: ORDER_CHANGES,
    notice: { ...FAILURE, success: () => PAYMENT_UNDONE_NOTICE },
  });

export const useManagedLineCancel = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestManagedLineCancel,
    changes: ORDER_CHANGES,
    notice: { ...FAILURE, success: () => CANCELLED_NOTICE },
  });

export const useClothingHandOut = (): UseMutationResult<
  ClothingHandOutResult,
  Error,
  ClothingHandOutBody
> =>
  useApiMutation({
    request: requestClothingHandOut,
    changes: [...ORDER_CHANGES, 'clothingLoan'],
    notice: { ...FAILURE, success: () => HANDED_OUT_NOTICE },
  });

export const useClothingArticleCreation = (): UseMutationResult<
  CreatedClothingArticle,
  Error,
  ClothingArticleFields
> =>
  useApiMutation({
    request: requestClothingArticleCreation,
    changes: CATALOGUE_CHANGES,
    notice: { success: () => SAVED_NOTICE },
  });

export const useClothingArticleChange = (): UseMutationResult<void, Error, ClothingArticleChange> =>
  useApiMutation({
    request: requestClothingArticleChange,
    changes: CATALOGUE_CHANGES,
    notice: { success: () => SAVED_NOTICE },
  });

export const useClothingArticleArchive = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestClothingArticleArchive,
    changes: CATALOGUE_CHANGES,
    notice: { ...FAILURE, success: () => ARCHIVED_NOTICE },
  });

export const useClothingArticleRestore = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestClothingArticleRestore,
    changes: CATALOGUE_CHANGES,
    notice: { ...FAILURE, success: () => RESTORED_NOTICE },
  });

export const useClothingVariants = (): UseMutationResult<void, Error, ClothingVariantsBody> =>
  useApiMutation({
    request: requestClothingVariants,
    changes: CATALOGUE_CHANGES,
    notice: { ...FAILURE, success: () => VARIANTS_SAVED_NOTICE },
  });

export const useClothingStockBooking = (): UseMutationResult<void, Error, ClothingStockBooking> =>
  useApiMutation({
    request: requestClothingStockBooking,
    changes: STOCK_CHANGES,
    notice: { ...FAILURE, success: (booking) => STOCK_NOTICES[booking.action] },
  });

export const useClothingLoanRecord = (): UseMutationResult<
  RecordedClothingLoan,
  Error,
  ClothingLoanBody
> =>
  useApiMutation({
    request: requestClothingLoanRecord,
    changes: LOAN_CHANGES,
    notice: { success: () => LOAN_RECORDED_NOTICE },
  });

export const useClothingLoanEnd = (): UseMutationResult<void, Error, ClothingLoanEnd> =>
  useApiMutation({
    request: requestClothingLoanEnd,
    changes: LOAN_CHANGES,
    notice: { ...FAILURE, success: (end) => LOAN_ENDED_NOTICES[end.ending] },
  });
