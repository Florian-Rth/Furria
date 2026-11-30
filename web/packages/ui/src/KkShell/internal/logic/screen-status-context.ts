import { createContext, useContext } from 'react';

export interface KkScreenStatusSlot {
  host: HTMLElement | null;
}

export const ScreenStatusContext = createContext<KkScreenStatusSlot | null>(null);

export const useScreenStatusSlot = (): KkScreenStatusSlot => {
  const slot = useContext(ScreenStatusContext);

  if (slot === null) {
    throw new Error('A screen status was rendered outside KkScreen.');
  }

  return slot;
};
