import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import { ClothingArticlePickers } from './ClothingArticlePickers';

export const ClothingFreeDesignGarmentPanel: FC = () => {
  const page = useFreeDesignContext();

  return <ClothingArticlePickers page={page} />;
};
