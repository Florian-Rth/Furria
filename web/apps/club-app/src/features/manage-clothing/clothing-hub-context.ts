import { createContext, useContext } from 'react';
import type { ClothingHub } from './hooks/use-clothing-hub';

export const ClothingHubContext = createContext<ClothingHub | null>(null);

export const useClothingHubContext = (): ClothingHub => {
  const hub = useContext(ClothingHubContext);
  if (hub === null) {
    throw new Error('useClothingHubContext must be used inside ClothingHubContext');
  }
  return hub;
};
