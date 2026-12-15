import type { FC } from 'react';
import type { ClothingPane } from '../clothing-pane';
import { ClothingArticlePane } from './ClothingArticlePane';
import { ClothingHandOutPane } from './ClothingHandOutPane';
import { ClothingLoanRecordPane } from './ClothingLoanRecordPane';
import { ClothingNewArticlePane } from './ClothingNewArticlePane';
import { ClothingOrderPane } from './ClothingOrderPane';
import { ClothingStockPane } from './ClothingStockPane';

interface ClothingPaneViewProps {
  pane: ClothingPane | null;
}

export const ClothingPaneView: FC<ClothingPaneViewProps> = ({ pane }) => {
  switch (pane?.kind) {
    case 'order':
      return <ClothingOrderPane clothingOrderId={pane.clothingOrderId} />;
    case 'handOut':
      return <ClothingHandOutPane />;
    case 'newArticle':
      return <ClothingNewArticlePane />;
    case 'article':
      return <ClothingArticlePane clothingArticleId={pane.clothingArticleId} />;
    case 'stock':
      return <ClothingStockPane clothingArticleId={pane.clothingArticleId} />;
    case 'newLoan':
      return <ClothingLoanRecordPane />;
    default:
      return null;
  }
};
