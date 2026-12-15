import { useIsWideScreen } from '@furria/ui/use-is-wide-screen';
import { useChildMatches, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { useCloseOnEscape } from '@/lib/use-close-on-escape';
import type { ClothingHubTab } from '../clothing-hub-copy';
import type { ClothingPane } from '../clothing-pane';
import { clothingPlaceOf } from '../clothing-pane';
import type { ClothingOrderFilter } from '../schemas';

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
  toggleToTakeBack: () => void;
  chooseTab: (tab: ClothingHubTab) => void;
  openOrder: (clothingOrderId: number) => void;
  openHandOut: () => void;
  openArticle: (clothingArticleId: number) => void;
  openNewArticle: () => void;
  openStock: (clothingArticleId: number) => void;
  openNewLoan: () => void;
  closePane: () => void;
}

export const useClothingHub = (): ClothingHub => {
  const isWide = useIsWideScreen();
  const navigate = useNavigate();
  const { tab, pane } = clothingPlaceOf(useChildMatches()[0]);
  const allowed = usePermissions().has(PERMISSION_KEYS.clothingManage);
  const [orderFilter, setOrderFilter] = useState<ClothingOrderFilter>('open');
  const [loanGroupId, setLoanGroupId] = useState<number | null>(null);
  const [toTakeBack, setToTakeBack] = useState(false);

  const chooseTab = (next: ClothingHubTab): void => {
    switch (next) {
      case 'orders':
        void navigate({ to: '/manage/clothing', resetScroll: false });
        return;
      case 'articles':
        void navigate({ to: '/manage/clothing/articles', resetScroll: false });
        return;
      case 'loans':
        void navigate({ to: '/manage/clothing/loans', resetScroll: false });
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
    orderFilter,
    chooseOrderFilter: setOrderFilter,
    loanGroupId,
    chooseLoanGroup: setLoanGroupId,
    toTakeBack,
    toggleToTakeBack: () => {
      setToTakeBack((current) => !current);
    },
    chooseTab,
    openOrder: (clothingOrderId) => {
      void navigate({
        to: '/manage/clothing/orders/$orderId',
        params: { orderId: String(clothingOrderId) },
        resetScroll: false,
      });
    },
    openHandOut: () => {
      void navigate({ to: '/manage/clothing/hand-out', resetScroll: false });
    },
    openArticle: (clothingArticleId) => {
      void navigate({
        to: '/manage/clothing/articles/$articleId',
        params: { articleId: String(clothingArticleId) },
        resetScroll: false,
      });
    },
    openNewArticle: () => {
      void navigate({ to: '/manage/clothing/articles/new', resetScroll: false });
    },
    openStock: (clothingArticleId) => {
      void navigate({
        to: '/manage/clothing/articles/$articleId/stock',
        params: { articleId: String(clothingArticleId) },
        resetScroll: false,
      });
    },
    openNewLoan: () => {
      void navigate({ to: '/manage/clothing/loans/new', resetScroll: false });
    },
    closePane,
  };
};
