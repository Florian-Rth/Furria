import type { KkScreenActions } from '@furria/ui/screen-declaration';
import { ARTICLES_NEW, HAND_OUT_ACTION, RECORD_LOAN } from '../clothing-hub-copy';
import type { ClothingHub } from './use-clothing-hub';

export const useClothingHubActions = (hub: ClothingHub): KkScreenActions | undefined => {
  if (!hub.allowed) {
    return undefined;
  }

  switch (hub.tab) {
    case 'orders':
      return [
        {
          id: 'clothing-hand-out',
          label: HAND_OUT_ACTION,
          icon: 'handshake',
          link: { to: '/manage/clothing/hand-out' },
          onSelect: hub.openHandOut,
          emphasis: true,
        },
      ];
    case 'articles':
      return [
        {
          id: 'clothing-new-article',
          label: ARTICLES_NEW,
          icon: 'add',
          link: { to: '/manage/clothing/articles/new' },
          onSelect: hub.openNewArticle,
          emphasis: true,
        },
      ];
    case 'loans':
      return [
        {
          id: 'clothing-new-loan',
          label: RECORD_LOAN,
          icon: 'add',
          link: { to: '/manage/clothing/loans/new' },
          onSelect: hub.openNewLoan,
          emphasis: true,
        },
      ];
  }
};
