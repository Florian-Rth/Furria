import type { ResponseMismatch } from '@furria/api-client';
import { createApiClient, reportMismatchToConsole } from '@furria/api-client';
import { checkForAppUpdate } from '@/lib/app-update';
import { readApiBaseUrl } from '@/lib/runtime-config';

const REQUEST_TIMEOUT_MS = 15_000;

const reportMismatchAndCheckForAppUpdate = (mismatch: ResponseMismatch): void => {
  reportMismatchToConsole(mismatch);
  checkForAppUpdate();
};

export const { apiFetch, apiStream, apiUrlOf } = createApiClient({
  readBaseUrl: readApiBaseUrl,
  timeoutMs: REQUEST_TIMEOUT_MS,
  reportMismatch: reportMismatchAndCheckForAppUpdate,
});
