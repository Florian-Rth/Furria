import { KkNote } from '@furria/ui/KkNote';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { HOLDS_LOAN_FACT, IN_STOCK_FACT, NOT_IN_STOCK_FACT } from '../clothing-copy';
import type { ClothingAvailability } from '../clothing-enums';

interface ClothingArticleFactsProps {
  availability: ClothingAvailability | null;
  holdsOpenLoan: boolean;
}

export const ClothingArticleFacts: FC<ClothingArticleFactsProps> = ({
  availability,
  holdsOpenLoan,
}) => {
  const inStock =
    availability === 'inStock' ? (
      <KkNote tone="hint" icon="checkCircle">
        {IN_STOCK_FACT}
      </KkNote>
    ) : null;
  const notInStock =
    availability === 'notInStock' ? (
      <KkNote tone="warning" icon="clock">
        {NOT_IN_STOCK_FACT}
      </KkNote>
    ) : null;
  const loan = holdsOpenLoan ? (
    <KkNote tone="info" icon="info">
      {HOLDS_LOAN_FACT}
    </KkNote>
  ) : null;

  return (
    <Stack sx={{ gap: 1 }}>
      {inStock}
      {notInStock}
      {loan}
    </Stack>
  );
};
