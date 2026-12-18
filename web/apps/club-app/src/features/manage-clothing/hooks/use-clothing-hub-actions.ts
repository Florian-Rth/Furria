import type { KkScreenActions } from '@furria/ui/screen-declaration';
import { useClothingBatchesQuery } from '../api';
import { ARTICLES_NEW, BATCH_TAB_ACTION, HAND_OUT_ACTION, RECORD_LOAN } from '../clothing-hub-copy';
import { NEW_TEMPLATE } from '../print-copy';
import type { ClothingHub } from './use-clothing-hub';

export const useClothingHubActions = (hub: ClothingHub): KkScreenActions | undefined => {
  const batches = useClothingBatchesQuery(hub.allowed && hub.tab === 'batches');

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
    case 'batches':
      return batches.data?.open === null
        ? [
            {
              id: 'clothing-new-batch',
              label: BATCH_TAB_ACTION,
              icon: 'add',
              link: { to: '/manage/clothing/batches/new' },
              onSelect: hub.openNewBatch,
              emphasis: true,
            },
          ]
        : undefined;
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
    case 'print':
      return [
        {
          id: 'clothing-new-template',
          label: NEW_TEMPLATE,
          icon: 'add',
          link: { to: '/manage/clothing/print/templates/new' },
          onSelect: hub.openNewTemplate,
          emphasis: true,
        },
      ];
  }
};
