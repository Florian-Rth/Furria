import { useState } from 'react';
import type { LineKey } from '@/features/running-order/schemas';

export interface WishBoard {
  addingKey: LineKey | null;
  toggleAdding: (key: LineKey) => void;
}

export const useWishBoard = (): WishBoard => {
  const [addingKey, setAddingKey] = useState<LineKey | null>(null);

  return {
    addingKey,
    toggleAdding: (key) => {
      setAddingKey((current) => (current === key ? null : key));
    },
  };
};
