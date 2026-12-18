import type { FC } from 'react';
import { useFreeDesignPanels } from '../free-design-context';
import { ClothingArticlePickers } from './ClothingArticlePickers';

export const ClothingFreeDesignGarmentPanel: FC = () => {
  const panels = useFreeDesignPanels();

  return <ClothingArticlePickers page={panels} />;
};
