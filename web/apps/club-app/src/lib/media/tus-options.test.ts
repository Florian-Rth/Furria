import { describe, expect, it } from 'vitest';
import { isRetriedStatus } from './tus-options';

describe('isRetriedStatus', () => {
  it.each([
    { status: 0, retried: true },
    { status: 204, retried: true },
    { status: 400, retried: false },
    { status: 403, retried: false },
    { status: 409, retried: true },
    { status: 413, retried: false },
    { status: 423, retried: true },
    { status: 499, retried: false },
    { status: 500, retried: true },
    { status: 503, retried: true },
  ])('retries status $status: $retried', ({ status, retried }) => {
    expect(isRetriedStatus(status)).toBe(retried);
  });
});
