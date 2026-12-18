import { KkButton } from '@furria/ui/KkButton';
import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import { useState } from 'react';
import { useClothingArticleArchive } from '../api';
import { ARCHIVE_CONFIRM, ARCHIVE_LABEL } from '../clothing-hub-copy';

const NO_FACTS: readonly [] = [];

interface ClothingArticleArchiveProps {
  clothingArticleId: number;
}

export const ClothingArticleArchive: FC<ClothingArticleArchiveProps> = ({ clothingArticleId }) => {
  const archive = useClothingArticleArchive();
  const [asking, setAsking] = useState(false);
  const ask = (): void => {
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    archive.mutate(clothingArticleId);
  };

  return (
    <>
      <KkButton variant="outlined" tone="danger" loading={archive.isPending} onClick={ask}>
        {ARCHIVE_LABEL}
      </KkButton>
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone="danger"
        eyebrow={ARCHIVE_CONFIRM.eyebrow}
        question={ARCHIVE_CONFIRM.question}
        explanation={ARCHIVE_CONFIRM.explanation}
        facts={NO_FACTS}
        confirmLabel={ARCHIVE_CONFIRM.confirmLabel}
        cancelLabel={ARCHIVE_CONFIRM.cancelLabel}
        closeLabel={ARCHIVE_CONFIRM.closeLabel}
      />
    </>
  );
};
