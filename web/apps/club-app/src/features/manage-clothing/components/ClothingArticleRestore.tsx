import { KkButton } from '@furria/ui/KkButton';
import type { FC } from 'react';
import { useClothingArticleRestore } from '../api';
import { RESTORE_LABEL } from '../clothing-hub-copy';

interface ClothingArticleRestoreProps {
  clothingArticleId: number;
}

export const ClothingArticleRestore: FC<ClothingArticleRestoreProps> = ({ clothingArticleId }) => {
  const restore = useClothingArticleRestore();
  const run = (): void => {
    restore.mutate(clothingArticleId);
  };

  return (
    <KkButton variant="outlined" size="small" loading={restore.isPending} onClick={run}>
      {RESTORE_LABEL}
    </KkButton>
  );
};
