import { useSyncExternalStore } from 'react';
import { readCountSnap, storeCountSnap, subscribeToCountSnap } from '../count-snap-store';

export interface CountSnap {
  on: boolean;
  toggle: (on: boolean) => void;
}

const SERVER_SNAPSHOT = (): boolean => false;

export const useCountSnap = (): CountSnap => {
  const on = useSyncExternalStore(subscribeToCountSnap, readCountSnap, SERVER_SNAPSHOT);

  return { on, toggle: storeCountSnap };
};
