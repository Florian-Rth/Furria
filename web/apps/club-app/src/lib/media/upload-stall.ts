export const STALL_CHECK_MS = 5_000;
export const WAITING_AFTER_MS = 15_000;
export const STALL_PATIENCE_MS = 60_000;
export const SHOWN_PATIENCE_MS = 10_000;
export const ANSWER_PATIENCE_MS = 120_000;

export interface UploadWatch {
  lastProgressAt: number;
  resumedAt: number;
  shownAt: number;
  allSent: boolean;
}

export type UploadFlow = 'flowing' | 'waiting' | 'stalled';

const isStalled = ({ lastProgressAt, resumedAt, shownAt }: UploadWatch, now: number): boolean => {
  const quietSince = Math.max(lastProgressAt, resumedAt);

  return shownAt > quietSince
    ? now - shownAt >= SHOWN_PATIENCE_MS
    : now - quietSince >= STALL_PATIENCE_MS;
};

const isUnanswered = ({ lastProgressAt, resumedAt }: UploadWatch, now: number): boolean =>
  now - Math.max(lastProgressAt, resumedAt) >= ANSWER_PATIENCE_MS;

export const uploadFlowOf = (watch: UploadWatch, now: number): UploadFlow => {
  if (watch.allSent) {
    return isUnanswered(watch, now) ? 'stalled' : 'flowing';
  }
  if (isStalled(watch, now)) {
    return 'stalled';
  }

  return now - watch.lastProgressAt >= WAITING_AFTER_MS ? 'waiting' : 'flowing';
};
