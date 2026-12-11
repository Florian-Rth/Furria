import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

const RETURN_AFTER_IDLE_MS = 20_000;

export interface MonitorScroll {
  focusRef: RefObject<HTMLDivElement | null>;
  onLook: () => void;
}

const centerOn = (element: HTMLDivElement | null, behavior: ScrollBehavior): void => {
  element?.scrollIntoView({ block: 'center', behavior });
};

export const useMonitorScroll = (focusKey: string): MonitorScroll => {
  const focusRef = useRef<HTMLDivElement | null>(null);
  const returnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const centeredOnce = useRef(false);

  useEffect(() => {
    centerOn(focusRef.current, centeredOnce.current ? 'smooth' : 'auto');
    centeredOnce.current = focusKey !== '';
  }, [focusKey]);

  useEffect(
    () => (): void => {
      if (returnTimer.current !== null) {
        clearTimeout(returnTimer.current);
      }
    },
    [],
  );

  const onLook = (): void => {
    if (returnTimer.current !== null) {
      clearTimeout(returnTimer.current);
    }
    returnTimer.current = setTimeout(() => {
      centerOn(focusRef.current, 'smooth');
    }, RETURN_AFTER_IDLE_MS);
  };

  return { focusRef, onLook };
};
