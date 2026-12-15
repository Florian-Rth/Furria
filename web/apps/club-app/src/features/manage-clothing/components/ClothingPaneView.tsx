import type { FC } from 'react';
import type { ClothingPane } from '../clothing-pane';
import { ClothingArticlePane } from './ClothingArticlePane';
import { ClothingBatchArrivalPane } from './ClothingBatchArrivalPane';
import { ClothingBatchEditPane } from './ClothingBatchEditPane';
import { ClothingBatchNewPane } from './ClothingBatchNewPane';
import { ClothingBatchPane } from './ClothingBatchPane';
import { ClothingHandOutPane } from './ClothingHandOutPane';
import { ClothingLoanRecordPane } from './ClothingLoanRecordPane';
import { ClothingNewArticlePane } from './ClothingNewArticlePane';
import { ClothingOrderPane } from './ClothingOrderPane';
import { ClothingStockPane } from './ClothingStockPane';
import { ClothingSupplierListPane } from './ClothingSupplierListPane';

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
    case 'newBatch':
      return <ClothingBatchNewPane />;
    case 'batch':
      return <ClothingBatchPane clothingBatchId={pane.clothingBatchId} />;
    case 'editBatch':
      return <ClothingBatchEditPane clothingBatchId={pane.clothingBatchId} />;
    case 'supplierList':
      return <ClothingSupplierListPane clothingBatchId={pane.clothingBatchId} />;
    case 'arrival':
      return <ClothingBatchArrivalPane clothingBatchId={pane.clothingBatchId} />;
    default:
      return null;
  }
};
