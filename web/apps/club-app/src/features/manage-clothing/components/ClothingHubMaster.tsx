import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { ClothingArticlesTab } from './ClothingArticlesTab';
import { ClothingBatchesTab } from './ClothingBatchesTab';
import { ClothingLoansTab } from './ClothingLoansTab';
import { ClothingOrdersTab } from './ClothingOrdersTab';
import { ClothingPrintTab } from './ClothingPrintTab';

export const ClothingHubMaster: FC = () => {
  const { tab } = useClothingHubContext();

  switch (tab) {
    case 'orders':
      return <ClothingOrdersTab />;
    case 'articles':
      return <ClothingArticlesTab />;
    case 'batches':
      return <ClothingBatchesTab />;
    case 'loans':
      return <ClothingLoansTab />;
    case 'print':
      return <ClothingPrintTab />;
  }
};
