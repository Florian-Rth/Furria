import { useSyncExternalStore } from 'react';

const FINE_POINTER_QUERY = '(pointer: fine)';

const subscribe = (listener: () => void): (() => void) => {
  const list = window.matchMedia(FINE_POINTER_QUERY);
  list.addEventListener('change', listener);
  return () => {
    list.removeEventListener('change', listener);
  };
};

const getSnapshot = (): boolean => window.matchMedia(FINE_POINTER_QUERY).matches;

const getServerSnapshot = (): boolean => false;

export const useFinePointer = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
