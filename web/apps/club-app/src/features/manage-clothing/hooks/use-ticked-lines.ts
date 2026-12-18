import { useState } from 'react';

export interface TickedLines {
  ticked: ReadonlySet<number>;
  toggle: (clothingOrderLineId: number, checked: boolean) => void;
  untick: (lineIds: readonly number[]) => void;
}

export const useTickedLines = (): TickedLines => {
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());

  return {
    ticked,
    toggle: (clothingOrderLineId, checked) => {
      setTicked((current) => {
        const next = new Set(current);
        if (checked) {
          next.add(clothingOrderLineId);
        } else {
          next.delete(clothingOrderLineId);
        }
        return next;
      });
    },
    untick: (lineIds) => {
      setTicked((current) => new Set([...current].filter((id) => !lineIds.includes(id))));
    },
  };
};
