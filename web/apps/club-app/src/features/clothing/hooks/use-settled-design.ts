import { useEffect, useState } from 'react';
import type { ClothingDesignData } from '../design-schemas';

export interface SettledDesign {
  design: ClothingDesignData | null;
  key: string | null;
}

const settledOf = (design: ClothingDesignData | null): SettledDesign => ({
  design,
  key: design === null ? null : JSON.stringify(design),
});

export const useSettledDesign = (
  design: ClothingDesignData | null,
  delayMs: number,
): SettledDesign => {
  const [settled, setSettled] = useState<SettledDesign>(() => settledOf(design));

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = settledOf(design);
      setSettled((current) => (current.design === design ? current : next));
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [design, delayMs]);

  return settled;
};
