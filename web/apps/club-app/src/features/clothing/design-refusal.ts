import type { ApiFieldFailure } from '@furria/api-client';

const PRICE_CHANGED_FIELD = 'printPriceChanged';
const DESIGN_REFUSED_FIELD = 'designRefused';

export const isDesignRefusal = (fields: readonly ApiFieldFailure[]): boolean =>
  fields.some((failure) => failure.field === DESIGN_REFUSED_FIELD);

export const isPriceChangedRefusal = (fields: readonly ApiFieldFailure[]): boolean =>
  fields.some((failure) => failure.field === PRICE_CHANGED_FIELD);

export const settleAtMost = async <TItem, TResult>(
  items: readonly TItem[],
  limit: number,
  run: (item: TItem) => Promise<TResult>,
): Promise<void> => {
  const queue = items.values();
  const worker = async (): Promise<void> => {
    for (const item of queue) {
      await run(item).catch(() => undefined);
    }
  };

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
};
