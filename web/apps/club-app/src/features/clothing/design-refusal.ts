import type { ApiFieldFailure } from '@furria/api-client';

const PRICE_CHANGED_FIELD = 'printPriceChanged';
const RESULT_FIELDS: ReadonlySet<string> = new Set(['request', 'conflict']);
const NOT_FOUND = 404;
const CONFLICT = 409;
const UNPROCESSABLE = 422;

export const isDesignRefusal = (
  status: number | null,
  fields: readonly ApiFieldFailure[],
): boolean => {
  if (status === NOT_FOUND) {
    return true;
  }

  return (
    (status === CONFLICT || status === UNPROCESSABLE) &&
    fields.length > 0 &&
    fields.every((failure) => RESULT_FIELDS.has(failure.field))
  );
};

export const isPriceChangedRefusal = (fields: readonly ApiFieldFailure[]): boolean =>
  fields.some((failure) => failure.field === PRICE_CHANGED_FIELD);

export const settleAtMost = async <TItem, TResult>(
  items: readonly TItem[],
  limit: number,
  run: (item: TItem) => Promise<TResult>,
): Promise<void> => {
  const queue = [...items];
  const worker = async (): Promise<void> => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) {
      await run(item).catch(() => undefined);
    }
  };

  await Promise.all(Array.from({ length: Math.min(limit, queue.length) }, worker));
};
