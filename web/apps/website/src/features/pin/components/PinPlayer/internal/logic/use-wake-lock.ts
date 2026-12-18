import { useEffect, useRef } from 'react';
import type { PinFilmMode } from '../../../../engine/film/film-store';
import type { WakeLockControl } from './wake-lock-control';

const NO_CONTROL: WakeLockControl = {
  sync: () => {},
  dispose: () => {},
};

export const useWakeLock = (mode: PinFilmMode): void => {
  const modeRef = useRef(mode);
  const control = useRef<WakeLockControl>(NO_CONTROL);

  useEffect(() => {
    if (!('wakeLock' in navigator)) {
      return undefined;
    }
    let mounted = true;
    void import('./wake-lock-control')
      .then(({ createWakeLockControl }) => {
        if (mounted) {
          control.current = createWakeLockControl(() => modeRef.current);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
      control.current.dispose();
      control.current = NO_CONTROL;
    };
  }, []);

  useEffect(() => {
    modeRef.current = mode;
    control.current.sync();
  }, [mode]);
};
