import { useEffect } from 'react';

const holdScreenAwake = (): (() => void) => {
  let lock: WakeLockSentinel | null = null;
  let released = false;

  const acquire = async (): Promise<void> => {
    const held = lock !== null && !lock.released;
    if (released || held || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) {
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (released) {
        void sentinel.release().catch(() => undefined);
        return;
      }
      lock = sentinel;
    } catch {
      lock = null;
    }
  };

  const reacquire = (): void => {
    void acquire();
  };

  document.addEventListener('visibilitychange', reacquire);
  reacquire();

  return (): void => {
    released = true;
    document.removeEventListener('visibilitychange', reacquire);
    void lock?.release().catch(() => undefined);
  };
};

export const useScreenWakeLock = (): void => {
  useEffect(holdScreenAwake, []);
};
