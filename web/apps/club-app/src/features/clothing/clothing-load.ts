import type { UseQueryResult } from '@tanstack/react-query';
import { isNotFoundError, toQueryErrorMessage } from '@/lib/query-error';
import { LOAD_FAILED_TITLE } from './clothing-copy';

export type ClothingLoadState = 'loading' | 'failed' | 'missing' | 'ready';

export interface ClothingLoad {
  state: ClothingLoadState;
  failure: string;
  retrying: boolean;
  retry: () => void;
}

const LOAD_MESSAGES = {
  unreachable: 'Keine Verbindung zum Server.',
  unexpected: LOAD_FAILED_TITLE,
  rejected: LOAD_FAILED_TITLE,
} as const;

const stateOf = <TData>(query: UseQueryResult<TData, Error>): ClothingLoadState => {
  if (query.data !== undefined) {
    return 'ready';
  }
  if (isNotFoundError(query.error)) {
    return 'missing';
  }

  return query.error === null ? 'loading' : 'failed';
};

export const clothingLoadOf = <TData>(query: UseQueryResult<TData, Error>): ClothingLoad => ({
  state: stateOf(query),
  failure: toQueryErrorMessage(query.error, LOAD_MESSAGES) ?? LOAD_FAILED_TITLE,
  retrying: query.isFetching,
  retry: () => {
    void query.refetch();
  },
});

export const missingLoadOf = <TData>(query: UseQueryResult<TData, Error>): ClothingLoad => ({
  ...clothingLoadOf(query),
  state: 'missing',
});
