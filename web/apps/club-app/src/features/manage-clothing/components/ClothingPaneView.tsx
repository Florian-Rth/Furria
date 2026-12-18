import type { FC } from 'react';
import type { ClothingPane } from '../clothing-pane';
import { ClothingArticlePane } from './ClothingArticlePane';
import { ClothingBatchArrivalPane } from './ClothingBatchArrivalPane';
import { ClothingBatchEditPane } from './ClothingBatchEditPane';
import { ClothingBatchNewPane } from './ClothingBatchNewPane';
import { ClothingBatchPane } from './ClothingBatchPane';
import { ClothingClubLogosPane } from './ClothingClubLogosPane';
import { ClothingFoilPane } from './ClothingFoilPane';
import { ClothingGroupLogosPane } from './ClothingGroupLogosPane';
import { ClothingHandOutPane } from './ClothingHandOutPane';
import { ClothingLoanRecordPane } from './ClothingLoanRecordPane';
import { ClothingNewArticlePane } from './ClothingNewArticlePane';
import { ClothingOrderPane } from './ClothingOrderPane';
import { ClothingPrintAreasPane } from './ClothingPrintAreasPane';
import { ClothingPrintRatePane } from './ClothingPrintRatePane';
import { ClothingStockPane } from './ClothingStockPane';
import { ClothingSupplierListPane } from './ClothingSupplierListPane';
import { ClothingTemplatePane } from './ClothingTemplatePane';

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
    case 'printAreas':
      return <ClothingPrintAreasPane clothingArticleId={pane.clothingArticleId} />;
    case 'printRate':
      return <ClothingPrintRatePane />;
    case 'newFoil':
      return <ClothingFoilPane plotFoilId={null} />;
    case 'foil':
      return <ClothingFoilPane plotFoilId={pane.plotFoilId} />;
    case 'newTemplate':
      return <ClothingTemplatePane printTemplateId={null} />;
    case 'template':
      return <ClothingTemplatePane printTemplateId={pane.printTemplateId} />;
    case 'clubLogos':
      return <ClothingClubLogosPane />;
    case 'groupLogos':
      return <ClothingGroupLogosPane groupId={pane.groupId} />;
    default:
      return null;
  }
};
