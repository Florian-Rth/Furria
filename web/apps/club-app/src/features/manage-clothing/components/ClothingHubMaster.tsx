import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { ClothingArticlesTab } from './ClothingArticlesTab';
import { ClothingLoansTab } from './ClothingLoansTab';
import { ClothingOrdersTab } from './ClothingOrdersTab';

export const ClothingHubMaster: FC = () => {
  const { tab } = useClothingHubContext();

  switch (tab) {
    case 'orders':
      return <ClothingOrdersTab />;
    case 'articles':
      return <ClothingArticlesTab />;
    case 'loans':
      return <ClothingLoansTab />;
  }
};
