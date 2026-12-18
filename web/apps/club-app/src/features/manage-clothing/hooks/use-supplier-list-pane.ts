import { useKkNotice } from '@furria/ui/KkNotice';
import { useClothingSupplierListQuery } from '../api';
import { COPIED_NOTICE, COPY_FAILED_NOTICE, SUPPLIER_PANE_TITLE } from '../clothing-hub-copy';
import type { ClothingSupplierList } from '../schemas';
import type { SupplierGroup } from '../supplier-list';
import { supplierGroupsOf, supplierTextOf } from '../supplier-list';

export interface SupplierListPane {
  list: ClothingSupplierList | undefined;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  groups: readonly SupplierGroup[];
  canShare: boolean;
  share: () => void;
  copy: () => void;
  print: () => void;
}

const isShareable = (): boolean => typeof navigator.share === 'function';

const isCancelled = (error: Error): boolean => error.name === 'AbortError';

export const useSupplierListPane = (clothingBatchId: number): SupplierListPane => {
  const query = useClothingSupplierListQuery(clothingBatchId);
  const raiseNotice = useKkNotice();
  const list = query.data;
  const groups = supplierGroupsOf(list?.rows ?? []);
  const text = list === undefined ? '' : supplierTextOf(list, groups);

  const failCopy = (): void => {
    raiseNotice({ tone: 'error', message: COPY_FAILED_NOTICE });
  };

  const copy = (): void => {
    if (navigator.clipboard === undefined) {
      failCopy();
      return;
    }
    void navigator.clipboard
      .writeText(text)
      .then(() => raiseNotice({ tone: 'success', message: COPIED_NOTICE }), failCopy);
  };

  const share = (): void => {
    if (!isShareable()) {
      copy();
      return;
    }
    void navigator
      .share({ title: list?.title ?? SUPPLIER_PANE_TITLE, text })
      .catch((error: Error) => {
        if (!isCancelled(error)) {
          copy();
        }
      });
  };

  return {
    list,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    groups,
    canShare: isShareable(),
    share,
    copy,
    print: () => {
      window.print();
    },
  };
};
