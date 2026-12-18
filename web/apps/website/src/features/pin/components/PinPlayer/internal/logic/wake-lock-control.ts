import type { PinFilmMode } from '../../../../engine/film/film-store';

const IDLE_RELEASE_MS = 180_000;

const wantsLock = (mode: PinFilmMode): boolean =>
  mode === 'playing' || mode === 'seeking' || mode === 'stopped';

export interface WakeLockControl {
  sync: () => void;
  dispose: () => void;
}

export const createWakeLockControl = (modeOf: () => PinFilmMode): WakeLockControl => {
  let sentinel: WakeLockSentinel | null = null;
  let pending = false;
  let idleTimer = 0;
  const release = (): void => {
    window.clearTimeout(idleTimer);
    const held = sentinel;
    sentinel = null;
    void held?.release().catch(() => {});
  };
  const restartIdle = (): void => {
    window.clearTimeout(idleTimer);
    if (modeOf() === 'stopped') {
      idleTimer = window.setTimeout(release, IDLE_RELEASE_MS);
    }
  };
  const request = (): void => {
    restartIdle();
    if (sentinel !== null || pending || document.hidden || !wantsLock(modeOf())) {
      return;
    }
    pending = true;
    navigator.wakeLock
      .request('screen')
      .then((lock) => {
        sentinel = lock;
        lock.addEventListener('release', () => {
          if (sentinel === lock) {
            sentinel = null;
          }
        });
        if (!wantsLock(modeOf())) {
          release();
        }
      })
      .catch(() => {})
      .finally(() => {
        pending = false;
      });
  };
  const onVisibility = (): void => {
    if (!document.hidden) {
      request();
    }
  };
  document.addEventListener('pointerdown', request);
  document.addEventListener('keydown', request);
  document.addEventListener('visibilitychange', onVisibility);
  request();
  return {
    sync: () => {
      if (wantsLock(modeOf())) {
        request();
        return;
      }
      release();
    },
    dispose: () => {
      document.removeEventListener('pointerdown', request);
      document.removeEventListener('keydown', request);
      document.removeEventListener('visibilitychange', onVisibility);
      release();
    },
  };
};
