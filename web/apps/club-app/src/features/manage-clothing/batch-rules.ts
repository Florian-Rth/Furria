import { toDayTime, toInstant } from '@/lib/day';
import { BATCH_ARTICLES_MAX, BATCH_DELIVERY_MAX, BATCH_TITLE_MAX } from './limits';
import type { ClothingBatchQuantity } from './requests';

export interface BatchDeadlineFields {
  day: string;
  time: string;
  held: string | null;
}

export interface BatchFormValues {
  title: string;
  deadline: BatchDeadlineFields;
  deliveryText: string;
  clothingArticleIds: readonly number[];
}

export type BatchFormIssue =
  | 'titleMissing'
  | 'titleTooLong'
  | 'deliveryTooLong'
  | 'noArticles'
  | 'tooManyArticles'
  | 'deadlineMissing'
  | 'deadlinePast';

export const deadlineFieldsOf = (instant: string | null): BatchDeadlineFields => {
  if (instant === null) {
    return { day: '', time: '', held: null };
  }

  return { ...toDayTime(instant), held: instant };
};

export const deadlineInstantOf = (deadline: BatchDeadlineFields): string | null => {
  if (deadline.day === '' || deadline.time === '') {
    return null;
  }

  const held = deadline.held === null ? null : toDayTime(deadline.held);
  const unchanged = held !== null && held.day === deadline.day && held.time === deadline.time;

  return unchanged ? deadline.held : toInstant(deadline.day, deadline.time);
};

export const batchFormIssuesOf = (
  values: BatchFormValues,
  deadlineLocked: boolean,
  now: Date,
): BatchFormIssue[] => {
  const issues: BatchFormIssue[] = [];
  const title = values.title.trim();
  const instant = deadlineInstantOf(values.deadline);

  if (title === '') {
    issues.push('titleMissing');
  } else if (title.length > BATCH_TITLE_MAX) {
    issues.push('titleTooLong');
  }
  if (values.deliveryText.trim().length > BATCH_DELIVERY_MAX) {
    issues.push('deliveryTooLong');
  }
  if (values.clothingArticleIds.length === 0) {
    issues.push('noArticles');
  } else if (values.clothingArticleIds.length > BATCH_ARTICLES_MAX) {
    issues.push('tooManyArticles');
  }
  if (instant === null) {
    issues.push('deadlineMissing');
  } else if (!deadlineLocked && new Date(instant).getTime() <= now.getTime()) {
    issues.push('deadlinePast');
  }

  return issues;
};

export const deliveryTextOf = (text: string): string | null => {
  const trimmed = text.trim();

  return trimmed === '' ? null : trimmed;
};

export const stockQuantitiesOf = (
  quantities: ReadonlyMap<number, number>,
  articleOfVariant: ReadonlyMap<number, number>,
  clothingArticleIds: readonly number[],
): ClothingBatchQuantity[] => {
  const chosen = new Set(clothingArticleIds);

  return [...quantities.entries()]
    .filter(([clothingVariantId, quantity]) => {
      const clothingArticleId = articleOfVariant.get(clothingVariantId);

      return quantity > 0 && clothingArticleId !== undefined && chosen.has(clothingArticleId);
    })
    .sort(([left], [right]) => left - right)
    .map(([clothingVariantId, quantity]) => ({ clothingVariantId, quantity }));
};

export interface ArrivalOutcome {
  served: number;
  unserved: number;
  toShelf: number;
}

export const arrivalOutcomeOf = (received: number, lineCount: number): ArrivalOutcome => {
  const served = Math.min(received, lineCount);

  return { served, unserved: lineCount - served, toShelf: received - served };
};

export const arrivalTotalsOf = (outcomes: readonly ArrivalOutcome[]): ArrivalOutcome =>
  outcomes.reduce(
    (sum, outcome) => ({
      served: sum.served + outcome.served,
      unserved: sum.unserved + outcome.unserved,
      toShelf: sum.toShelf + outcome.toShelf,
    }),
    { served: 0, unserved: 0, toShelf: 0 },
  );

export interface BatchSeedSource {
  title: string;
  orderDeadline: string;
  expectedDeliveryText: string | null;
  isClosed: boolean;
  articles: readonly { clothingArticleId: number }[];
  variants: readonly { clothingVariantId: number; stockQuantity: number }[];
}

export interface BatchSeedValues {
  title: string;
  deadline: BatchDeadlineFields;
  deliveryText: string;
  clothingArticleIds: readonly number[];
  stockQuantities: ReadonlyMap<number, number>;
  locked: boolean;
}

export const EMPTY_BATCH_SEED: BatchSeedValues = {
  title: '',
  deadline: { day: '', time: '', held: null },
  deliveryText: '',
  clothingArticleIds: [],
  stockQuantities: new Map(),
  locked: false,
};

export const batchSeedOf = (batch: BatchSeedSource): BatchSeedValues => ({
  title: batch.title,
  deadline: deadlineFieldsOf(batch.orderDeadline),
  deliveryText: batch.expectedDeliveryText ?? '',
  clothingArticleIds: batch.articles.map((article) => article.clothingArticleId),
  stockQuantities: new Map(
    batch.variants
      .filter((variant) => variant.stockQuantity > 0)
      .map((variant) => [variant.clothingVariantId, variant.stockQuantity]),
  ),
  locked: batch.isClosed,
});
