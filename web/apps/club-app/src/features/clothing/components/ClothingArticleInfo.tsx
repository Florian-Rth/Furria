import { KkChip } from '@furria/ui/KkChip';
import { KkHeading } from '@furria/ui/KkHeading';
import { KkMeta } from '@furria/ui/KkMeta';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { forGroupLabel, LOAN_TAG } from '../clothing-copy';
import type { ClothingShopArticle } from '../schemas';

interface ClothingArticleInfoProps {
  article: ClothingShopArticle;
  price: string;
}

export const ClothingArticleInfo: FC<ClothingArticleInfoProps> = ({ article, price }) => {
  const isLoan = article.kind === 'loan';
  const loanTag = isLoan ? <KkChip tone="ink">{LOAN_TAG}</KkChip> : null;
  const priceLine = isLoan ? null : <KkHeading level={2}>{price}</KkHeading>;
  const groupNames = article.forGroups.map((group) => group.name).join(', ');
  const groups =
    article.forGroups.length === 0 ? null : <KkMeta>{forGroupLabel(groupNames)}</KkMeta>;

  return (
    <Stack sx={{ gap: 0.75, alignItems: 'flex-start' }}>
      {loanTag}
      <KkHeading level={1}>{article.name}</KkHeading>
      {priceLine}
      {groups}
    </Stack>
  );
};
