import { useState } from 'react';
import { toWriteFailure } from '@/features/write/write-failure';
import { useNow } from '@/lib/use-now';
import {
  useClothingBatchChange,
  useClothingBatchOpening,
  useManagedClothingArticleDetails,
  useManagedClothingArticlesQuery,
} from '../api';
import type { BatchDeadlineFields, BatchFormIssue, BatchSeedValues } from '../batch-rules';
import {
  batchFormIssuesOf,
  deadlineInstantOf,
  deliveryTextOf,
  stockQuantitiesOf,
} from '../batch-rules';
import { useClothingHubContext } from '../clothing-hub-context';
import type { ClothingBatchFields } from '../requests';
import type { ManagedClothingArticleSummary, ManagedClothingVariant } from '../schemas';

const NOW_TICK_MS = 30_000;

export interface BatchFormSeed extends BatchSeedValues {
  clothingBatchId: number | null;
}

export interface BatchStockRow {
  clothingVariantId: number;
  colourName: string;
  colourHex: string;
  size: string;
  quantity: number;
}

export interface BatchStockArticle {
  clothingArticleId: number;
  name: string;
  rows: readonly BatchStockRow[];
}

export interface BatchForm {
  isNew: boolean;
  locked: boolean;
  title: string;
  setTitle: (title: string) => void;
  deadline: BatchDeadlineFields;
  setDeadlineDay: (day: string) => void;
  setDeadlineTime: (time: string) => void;
  deliveryText: string;
  setDeliveryText: (text: string) => void;
  articles: readonly ManagedClothingArticleSummary[] | null;
  isChosen: (clothingArticleId: number) => boolean;
  toggleArticle: (clothingArticleId: number, chosen: boolean) => void;
  stockArticles: readonly BatchStockArticle[];
  stockLoading: boolean;
  stockFailed: boolean;
  retryStock: () => void;
  setQuantity: (clothingVariantId: number, quantity: number) => void;
  issues: ReadonlySet<BatchFormIssue>;
  rejection: string | null;
  submitting: boolean;
  submit: () => void;
}

const isHeldDeadlinePast = (held: string | null, now: Date): boolean =>
  held !== null && new Date(held).getTime() <= now.getTime();

const stockArticleOf = (
  clothingArticleId: number,
  name: string,
  variants: readonly ManagedClothingVariant[],
  quantities: ReadonlyMap<number, number>,
): BatchStockArticle => ({
  clothingArticleId,
  name,
  rows: variants
    .map((variant) => ({
      clothingVariantId: variant.clothingVariantId,
      colourName: variant.colourName,
      colourHex: variant.colourHex,
      size: variant.size,
      quantity: quantities.get(variant.clothingVariantId) ?? 0,
      isActive: variant.isActive,
    }))
    .filter((row) => row.isActive || row.quantity > 0),
});

export const useBatchForm = (seed: BatchFormSeed): BatchForm => {
  const hub = useClothingHubContext();
  const now = useNow(NOW_TICK_MS);
  const articlesQuery = useManagedClothingArticlesQuery(true);
  const opening = useClothingBatchOpening();
  const change = useClothingBatchChange();
  const [title, setTitle] = useState(seed.title);
  const [deadline, setDeadline] = useState(seed.deadline);
  const [deliveryText, setDeliveryText] = useState(seed.deliveryText);
  const [chosenIds, setChosenIds] = useState<readonly number[]>(seed.clothingArticleIds);
  const [quantities, setQuantities] = useState<ReadonlyMap<number, number>>(seed.stockQuantities);
  const [attempted, setAttempted] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const details = useManagedClothingArticleDetails(chosenIds);

  const articles =
    articlesQuery.data?.articles.filter(
      (article) => article.archivedAt === null || chosenIds.includes(article.clothingArticleId),
    ) ?? null;
  const stockArticles = chosenIds.flatMap((clothingArticleId) => {
    const article = details.articles.get(clothingArticleId);

    return article === undefined
      ? []
      : [stockArticleOf(clothingArticleId, article.name, article.variants, quantities)];
  });
  const articleOfVariant = new Map(
    [...details.articles.values()].flatMap((article) =>
      article.variants.map((variant) => [variant.clothingVariantId, article.clothingArticleId]),
    ),
  );
  const locked = seed.locked || isHeldDeadlinePast(seed.deadline.held, now);
  const values = { title, deadline, deliveryText, clothingArticleIds: chosenIds };
  const allIssues = batchFormIssuesOf(values, locked, now);
  const pending = opening.isPending || change.isPending;

  const fail = (error: Error): void => {
    setRejection(toWriteFailure(error, []).footer);
  };

  const sentArticleIds = locked ? seed.clothingArticleIds : chosenIds;
  const fieldsOf = (orderDeadline: string): ClothingBatchFields => ({
    title: title.trim(),
    orderDeadline,
    expectedDeliveryText: deliveryTextOf(deliveryText),
    clothingArticleIds: sentArticleIds,
    stockQuantities: stockQuantitiesOf(quantities, articleOfVariant, sentArticleIds),
  });

  const submit = (): void => {
    const orderDeadline = locked ? seed.deadline.held : deadlineInstantOf(deadline);
    setAttempted(true);
    if (allIssues.length > 0 || orderDeadline === null || details.loading || details.failed) {
      return;
    }
    setRejection(null);
    const fields = fieldsOf(orderDeadline);

    if (seed.clothingBatchId === null) {
      opening.mutate(fields, {
        onSuccess: (opened) => {
          hub.openBatchPane('batch', opened.clothingBatchId);
        },
        onError: fail,
      });
      return;
    }

    const clothingBatchId = seed.clothingBatchId;
    change.mutate(
      { clothingBatchId, fields },
      {
        onSuccess: () => {
          hub.openBatchPane('batch', clothingBatchId);
        },
        onError: fail,
      },
    );
  };

  return {
    isNew: seed.clothingBatchId === null,
    locked,
    title,
    setTitle,
    deadline,
    setDeadlineDay: (day) => {
      setDeadline((current) => ({ ...current, day }));
    },
    setDeadlineTime: (time) => {
      setDeadline((current) => ({ ...current, time }));
    },
    deliveryText,
    setDeliveryText,
    articles,
    isChosen: (clothingArticleId) => chosenIds.includes(clothingArticleId),
    toggleArticle: (clothingArticleId, chosen) => {
      setChosenIds((current) =>
        chosen
          ? [...current.filter((id) => id !== clothingArticleId), clothingArticleId]
          : current.filter((id) => id !== clothingArticleId),
      );
    },
    stockArticles,
    stockLoading: details.loading,
    stockFailed: details.failed,
    retryStock: details.retry,
    setQuantity: (clothingVariantId, quantity) => {
      setQuantities((current) => new Map(current).set(clothingVariantId, quantity));
    },
    issues: new Set(attempted ? allIssues : []),
    rejection,
    submitting: pending,
    submit,
  };
};
