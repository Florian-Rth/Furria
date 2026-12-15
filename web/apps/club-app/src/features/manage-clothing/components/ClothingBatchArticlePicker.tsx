import { KkCheckboxRow } from '@furria/ui/KkCheckboxRow';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkNote } from '@furria/ui/KkNote';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { CATEGORY_LABELS } from '@/features/clothing/clothing-copy';
import {
  BATCH_ARTICLES_TITLE,
  BATCH_ISSUES,
  KIND_LABELS,
  NO_BATCH_ARTICLES,
} from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { BatchForm } from '../hooks/use-batch-form';

const SKELETON_ROWS = 4;
const SEPARATOR = ' · ';

interface ClothingBatchArticlePickerProps {
  form: BatchForm;
}

export const ClothingBatchArticlePicker: FC<ClothingBatchArticlePickerProps> = ({ form }) => {
  const { articles } = form;
  const issue = form.issues.has('noArticles')
    ? BATCH_ISSUES.noArticles
    : form.issues.has('tooManyArticles')
      ? BATCH_ISSUES.tooManyArticles
      : null;
  const issueNote =
    issue === null ? null : (
      <KkNote tone="warning" icon="alert">
        {issue}
      </KkNote>
    );
  const rows = (articles ?? []).map((article) => {
    const toggle = (checked: boolean): void => {
      form.toggleArticle(article.clothingArticleId, checked);
    };
    const checked = form.isChosen(article.clothingArticleId);
    const description = [CATEGORY_LABELS[article.category], KIND_LABELS[article.kind]].join(
      SEPARATOR,
    );

    return (
      <KkCheckboxRow
        key={article.clothingArticleId}
        label={article.name}
        description={description}
        checked={checked}
        disabled={form.locked}
        onChange={toggle}
      />
    );
  });
  const empty =
    articles?.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_BATCH_ARTICLES}
      </KkText>
    ) : null;
  const list =
    articles === null ? (
      <KkSkeletonRow count={SKELETON_ROWS} shape="select" />
    ) : (
      <Stack sx={{ minWidth: 0 }}>{rows}</Stack>
    );

  return (
    <KkFormSection title={BATCH_ARTICLES_TITLE} landing={CLOTHING_HUB_SPOTS.batchArticles}>
      {issueNote}
      {empty}
      {list}
    </KkFormSection>
  );
};
