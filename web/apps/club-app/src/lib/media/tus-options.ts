import { transferStatusOf } from '@furria/api-client/upload-failure';
import { DetailedError } from 'tus-js-client';

export const TUS_CHUNK_BYTES = 16 * 1024 * 1024;
export const TUS_RETRY_DELAYS_MS = [0, 1_000, 3_000, 5_000, 10_000, 20_000, 30_000, 60_000];

const CLIENT_ERRORS_FROM = 400;
const SERVER_ERRORS_FROM = 500;
const RETRIED_CLIENT_ERRORS: ReadonlySet<number> = new Set([409, 423]);

export const isRetriedStatus = (status: number): boolean =>
  status < CLIENT_ERRORS_FROM || status >= SERVER_ERRORS_FROM || RETRIED_CLIENT_ERRORS.has(status);

export const shouldRetryTus = (error: DetailedError): boolean =>
  isRetriedStatus(error.originalResponse?.getStatus() ?? 0);

export const failureStatusOf = (error: Error): number | null =>
  error instanceof DetailedError
    ? transferStatusOf(
        error.originalResponse?.getStatus() ?? null,
        error.originalRequest?.getMethod() ?? null,
      )
    : null;

export const isSameMetadata = (
  left: Record<string, string>,
  right: Record<string, string>,
): boolean =>
  Object.keys(left).length === Object.keys(right).length &&
  Object.entries(left).every(([key, value]) => right[key] === value);
