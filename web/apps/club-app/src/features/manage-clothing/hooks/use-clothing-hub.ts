import { useIsWideScreen } from '@furria/ui/use-is-wide-screen';
import { useChildMatches, useNavigate, useSearch } from '@tanstack/react-router';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { useCloseOnEscape } from '@/lib/use-close-on-escape';
import type { ClothingHubTab } from '../clothing-hub-copy';
import type { BatchPaneKind, ClothingPane } from '../clothing-pane';
import { clothingPlaceOf } from '../clothing-pane';
import type { ClothingHubSearch, ClothingOrderFilter } from '../schemas';

export interface ClothingHub {
  allowed: boolean;
  isWide: boolean;
  tab: ClothingHubTab;
  pane: ClothingPane | null;
  orderFilter: ClothingOrderFilter;
  chooseOrderFilter: (filter: ClothingOrderFilter) => void;
  loanGroupId: number | null;
  chooseLoanGroup: (groupId: number | null) => void;
  toTakeBack: boolean;
  chooseToTakeBack: (toTakeBack: boolean) => void;
  chooseTab: (tab: ClothingHubTab) => void;
  openOrder: (clothingOrderId: number) => void;
  openHandOut: () => void;
  openArticle: (clothingArticleId: number) => void;
  openNewArticle: () => void;
  openStock: (clothingArticleId: number) => void;
  openNewLoan: () => void;
  openNewBatch: () => void;
  openBatchPane: (kind: BatchPaneKind, clothingBatchId: number) => void;
  openPrintAreas: (clothingArticleId: number) => void;
  openPrintRate: () => void;
  openNewFoil: () => void;
  openFoil: (plotFoilId: number) => void;
  openNewTemplate: () => void;
  openTemplate: (printTemplateId: number) => void;
  openClubLogos: () => void;
  openGroupLogos: (groupId: number) => void;
  closePane: () => void;
}

const BATCH_PANE_PATHS = {
  batch: '/manage/clothing/batches/$batchId',
  editBatch: '/manage/clothing/batches/$batchId/edit',
  supplierList: '/manage/clothing/batches/$batchId/supplier-list',
  arrival: '/manage/clothing/batches/$batchId/arrival',
} as const satisfies Record<BatchPaneKind, string>;

const HUB_ROUTE_ID = '/_app/manage/clothing';
const DEFAULT_ORDER_FILTER: ClothingOrderFilter = 'open';

const ordersSearchOf = (search: ClothingHubSearch): ClothingHubSearch => ({
  filter: search.filter,
});

const loansSearchOf = (search: ClothingHubSearch): ClothingHubSearch => ({
  toTakeBack: search.toTakeBack,
  groupId: search.groupId,
});

export const useClothingHub = (): ClothingHub => {
  const isWide = useIsWideScreen();
  const navigate = useNavigate();
  const { tab, pane } = clothingPlaceOf(useChildMatches()[0]);
  const allowed = usePermissions().has(PERMISSION_KEYS.clothingManage);
  const search = useSearch({ from: HUB_ROUTE_ID });

  const replaceSearch = (next: ClothingHubSearch): void => {
    void navigate({ to: '.', search: next, replace: true, resetScroll: false });
  };

  const chooseTab = (next: ClothingHubTab): void => {
    switch (next) {
      case 'orders':
        void navigate({
          to: '/manage/clothing',
          search: ordersSearchOf(search),
          resetScroll: false,
        });
        return;
      case 'articles':
        void navigate({ to: '/manage/clothing/articles', resetScroll: false });
        return;
      case 'batches':
        void navigate({ to: '/manage/clothing/batches', resetScroll: false });
        return;
      case 'loans':
        void navigate({
          to: '/manage/clothing/loans',
          search: loansSearchOf(search),
          resetScroll: false,
        });
        return;
      case 'print':
        void navigate({ to: '/manage/clothing/print', resetScroll: false });
        return;
    }
  };

  const closePane = (): void => {
    chooseTab(tab);
  };

  useCloseOnEscape(isWide && pane !== null, closePane);

  return {
    allowed,
    isWide,
    tab,
    pane,
    orderFilter: search.filter ?? DEFAULT_ORDER_FILTER,
    chooseOrderFilter: (filter) => {
      replaceSearch({ filter: filter === DEFAULT_ORDER_FILTER ? undefined : filter });
    },
    loanGroupId: search.groupId ?? null,
    chooseLoanGroup: (groupId) => {
      replaceSearch({ ...loansSearchOf(search), groupId: groupId ?? undefined });
    },
    toTakeBack: search.toTakeBack ?? false,
    chooseToTakeBack: (toTakeBack) => {
      replaceSearch({ ...loansSearchOf(search), toTakeBack: toTakeBack || undefined });
    },
    chooseTab,
    openOrder: (clothingOrderId) => {
      void navigate({
        to: '/manage/clothing/orders/$orderId',
        params: { orderId: String(clothingOrderId) },
        search,
        resetScroll: false,
      });
    },
    openHandOut: () => {
      void navigate({ to: '/manage/clothing/hand-out', search, resetScroll: false });
    },
    openArticle: (clothingArticleId) => {
      void navigate({
        to: '/manage/clothing/articles/$articleId',
        params: { articleId: String(clothingArticleId) },
        search,
        resetScroll: false,
      });
    },
    openNewArticle: () => {
      void navigate({ to: '/manage/clothing/articles/new', search, resetScroll: false });
    },
    openStock: (clothingArticleId) => {
      void navigate({
        to: '/manage/clothing/articles/$articleId/stock',
        params: { articleId: String(clothingArticleId) },
        search,
        resetScroll: false,
      });
    },
    openNewLoan: () => {
      void navigate({ to: '/manage/clothing/loans/new', search, resetScroll: false });
    },
    openNewBatch: () => {
      void navigate({ to: '/manage/clothing/batches/new', resetScroll: false });
    },
    openBatchPane: (kind, clothingBatchId) => {
      void navigate({
        to: BATCH_PANE_PATHS[kind],
        params: { batchId: String(clothingBatchId) },
        resetScroll: false,
      });
    },
    openPrintAreas: (clothingArticleId) => {
      void navigate({
        to: '/manage/clothing/articles/$articleId/print-areas',
        params: { articleId: String(clothingArticleId) },
        search,
        resetScroll: false,
      });
    },
    openPrintRate: () => {
      void navigate({ to: '/manage/clothing/print/rate', resetScroll: false });
    },
    openNewFoil: () => {
      void navigate({ to: '/manage/clothing/print/foils/new', resetScroll: false });
    },
    openFoil: (plotFoilId) => {
      void navigate({
        to: '/manage/clothing/print/foils/$foilId',
        params: { foilId: String(plotFoilId) },
        resetScroll: false,
      });
    },
    openNewTemplate: () => {
      void navigate({ to: '/manage/clothing/print/templates/new', resetScroll: false });
    },
    openTemplate: (printTemplateId) => {
      void navigate({
        to: '/manage/clothing/print/templates/$templateId',
        params: { templateId: String(printTemplateId) },
        resetScroll: false,
      });
    },
    openClubLogos: () => {
      void navigate({ to: '/manage/clothing/print/logos/club', resetScroll: false });
    },
    openGroupLogos: (groupId) => {
      void navigate({
        to: '/manage/clothing/print/logos/$groupId',
        params: { groupId: String(groupId) },
        resetScroll: false,
      });
    },
    closePane,
  };
};
