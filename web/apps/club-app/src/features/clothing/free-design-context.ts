import { createContext, useContext } from 'react';
import type { ClothingFreeDesignPage } from './hooks/use-clothing-free-design-page';

export const FreeDesignContext = createContext<ClothingFreeDesignPage | null>(null);

export const useFreeDesignContext = (): ClothingFreeDesignPage => {
  const page = useContext(FreeDesignContext);

  if (page === null) {
    throw new Error('useFreeDesignContext must be used inside the free designer.');
  }

  return page;
};
