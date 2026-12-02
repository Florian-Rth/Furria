import type { Upload } from 'tus-js-client';
import type { UploadWatch } from './upload-stall';
import { STALL_CHECK_MS, uploadFlowOf } from './upload-stall';

export interface TusStallGuard {
  progressed: (sent: number, total: number) => void;
  stop: () => void;
}

export const guardTusUpload = (
  upload: Upload,
  onWaiting: (waiting: boolean) => void,
): TusStallGuard => {
  const watch: UploadWatch = {
    lastProgressAt: Date.now(),
    resumedAt: 0,
    shownAt: 0,
    allSent: false,
  };
  let waiting = false;
  let lastSent = 0;

  const showWaiting = (next: boolean): void => {
    if (waiting !== next) {
      waiting = next;
      onWaiting(next);
    }
  };
  const resume = (): void => {
    watch.resumedAt = Date.now();
    showWaiting(true);
    void upload
      .abort(false)
      .then(() => {
        upload.start();
      })
      .catch(() => undefined);
  };
  const check = (): void => {
    const flow = uploadFlowOf(watch, Date.now());
    if (flow === 'stalled') {
      resume();
      return;
    }
    showWaiting(flow === 'waiting' || !navigator.onLine);
  };
  const followVisibility = (): void => {
    if (document.visibilityState === 'visible') {
      watch.shownAt = Date.now();
    }
  };
  const goneOffline = (): void => {
    showWaiting(true);
  };
  const timer = window.setInterval(check, STALL_CHECK_MS);
  document.addEventListener('visibilitychange', followVisibility);
  window.addEventListener('online', resume);
  window.addEventListener('offline', goneOffline);

  return {
    progressed: (sent, total) => {
      const moved = sent > lastSent;
      lastSent = sent;
      watch.allSent = sent >= total;
      if (moved || watch.allSent) {
        watch.lastProgressAt = Date.now();
        showWaiting(false);
      }
    },
    stop: () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', followVisibility);
      window.removeEventListener('online', resume);
      window.removeEventListener('offline', goneOffline);
    },
  };
};
