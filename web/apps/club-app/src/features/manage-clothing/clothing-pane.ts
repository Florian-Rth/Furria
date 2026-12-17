import type { ClothingHubTab } from './clothing-hub-copy';

const ROUTE_PREFIX = '/_app/manage/clothing/';
const NO_PANE_KEY = 'none';

export type ClothingPane =
  | { kind: 'order'; clothingOrderId: number }
  | { kind: 'handOut' }
  | { kind: 'newArticle' }
  | { kind: 'article'; clothingArticleId: number }
  | { kind: 'stock'; clothingArticleId: number }
  | { kind: 'newLoan' }
  | { kind: 'newBatch' }
  | { kind: BatchPaneKind; clothingBatchId: number }
  | { kind: 'printAreas'; clothingArticleId: number }
  | { kind: 'printRate' }
  | { kind: 'newFoil' }
  | { kind: 'foil'; plotFoilId: number }
  | { kind: 'newTemplate' }
  | { kind: 'template'; printTemplateId: number }
  | { kind: 'clubLogos' }
  | { kind: 'groupLogos'; groupId: number };

export type BatchPaneKind = 'batch' | 'editBatch' | 'supplierList' | 'arrival';

export interface ClothingRouteMatch {
  routeId: string;
  params: Partial<Record<string, string>>;
}

export interface ClothingHubPlace {
  tab: ClothingHubTab;
  pane: ClothingPane | null;
}

const idOf = (text: string | undefined): number | null => {
  const id = Number(text);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const ORDERS_HOME: ClothingHubPlace = { tab: 'orders', pane: null };

const articlePlaceOf = (
  text: string | undefined,
  kind: 'article' | 'stock' | 'printAreas',
): ClothingHubPlace => {
  const clothingArticleId = idOf(text);

  return {
    tab: 'articles',
    pane: clothingArticleId === null ? null : { kind, clothingArticleId },
  };
};

const BATCHES_HOME: ClothingHubPlace = { tab: 'batches', pane: null };
const PRINT_HOME: ClothingHubPlace = { tab: 'print', pane: null };

const printPlaceOf = (pane: ClothingPane | null): ClothingHubPlace => ({ tab: 'print', pane });

const foilPlaceOf = (text: string | undefined): ClothingHubPlace => {
  const plotFoilId = idOf(text);

  return printPlaceOf(plotFoilId === null ? null : { kind: 'foil', plotFoilId });
};

const templatePlaceOf = (text: string | undefined): ClothingHubPlace => {
  const printTemplateId = idOf(text);

  return printPlaceOf(printTemplateId === null ? null : { kind: 'template', printTemplateId });
};

const logosPlaceOf = (text: string | undefined): ClothingHubPlace => {
  const groupId = idOf(text);

  return printPlaceOf(groupId === null ? null : { kind: 'groupLogos', groupId });
};

const batchPlaceOf = (text: string | undefined, kind: BatchPaneKind): ClothingHubPlace => {
  const clothingBatchId = idOf(text);

  return {
    tab: 'batches',
    pane: clothingBatchId === null ? null : { kind, clothingBatchId },
  };
};

export const clothingPlaceOf = (match: ClothingRouteMatch | undefined): ClothingHubPlace => {
  if (match === undefined) {
    return ORDERS_HOME;
  }

  switch (match.routeId.replace(ROUTE_PREFIX, '')) {
    case 'orders/$orderId': {
      const clothingOrderId = idOf(match.params.orderId);
      return {
        tab: 'orders',
        pane: clothingOrderId === null ? null : { kind: 'order', clothingOrderId },
      };
    }
    case 'hand-out':
      return { tab: 'orders', pane: { kind: 'handOut' } };
    case 'articles':
      return { tab: 'articles', pane: null };
    case 'articles_/new':
      return { tab: 'articles', pane: { kind: 'newArticle' } };
    case 'articles_/$articleId':
      return articlePlaceOf(match.params.articleId, 'article');
    case 'articles_/$articleId_/stock':
      return articlePlaceOf(match.params.articleId, 'stock');
    case 'articles_/$articleId_/print-areas':
      return articlePlaceOf(match.params.articleId, 'printAreas');
    case 'loans':
      return { tab: 'loans', pane: null };
    case 'loans_/new':
      return { tab: 'loans', pane: { kind: 'newLoan' } };
    case 'batches':
      return BATCHES_HOME;
    case 'batches_/new':
      return { tab: 'batches', pane: { kind: 'newBatch' } };
    case 'batches_/$batchId':
      return batchPlaceOf(match.params.batchId, 'batch');
    case 'batches_/$batchId_/edit':
      return batchPlaceOf(match.params.batchId, 'editBatch');
    case 'batches_/$batchId_/supplier-list':
      return batchPlaceOf(match.params.batchId, 'supplierList');
    case 'batches_/$batchId_/arrival':
      return batchPlaceOf(match.params.batchId, 'arrival');
    case 'print':
      return PRINT_HOME;
    case 'print_/rate':
      return printPlaceOf({ kind: 'printRate' });
    case 'print_/foils/new':
      return printPlaceOf({ kind: 'newFoil' });
    case 'print_/foils/$foilId':
      return foilPlaceOf(match.params.foilId);
    case 'print_/templates/new':
      return printPlaceOf({ kind: 'newTemplate' });
    case 'print_/templates/$templateId':
      return templatePlaceOf(match.params.templateId);
    case 'print_/logos/club':
      return printPlaceOf({ kind: 'clubLogos' });
    case 'print_/logos/$groupId':
      return logosPlaceOf(match.params.groupId);
    default:
      return ORDERS_HOME;
  }
};

export const clothingPaneKeyOf = (pane: ClothingPane | null): string => {
  if (pane === null) {
    return NO_PANE_KEY;
  }

  switch (pane.kind) {
    case 'order':
      return `order:${pane.clothingOrderId}`;
    case 'article':
    case 'stock':
    case 'printAreas':
      return `${pane.kind}:${pane.clothingArticleId}`;
    case 'batch':
    case 'editBatch':
    case 'supplierList':
    case 'arrival':
      return `${pane.kind}:${pane.clothingBatchId}`;
    case 'foil':
      return `foil:${pane.plotFoilId}`;
    case 'template':
      return `template:${pane.printTemplateId}`;
    case 'groupLogos':
      return `groupLogos:${pane.groupId}`;
    default:
      return pane.kind;
  }
};
