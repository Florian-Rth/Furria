import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useManagedClothingArticlesQuery } from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { ARCHIVED_TITLE, NO_ARTICLES } from '../clothing-hub-copy';
import { ClothingArticleRow } from './ClothingArticleRow';
import { ClothingLoadFailure } from './ClothingLoadFailure';

const SKELETON_ROWS = 6;

export const ClothingArticlesTab: FC = () => {
  const hub = useClothingHubContext();
  const query = useManagedClothingArticlesQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };

  if (query.data === undefined) {
    return query.error === null ? (
      <KkSkeletonRow count={SKELETON_ROWS} shape="select" />
    ) : (
      <ClothingLoadFailure error={query.error} retrying={query.isFetching} onRetry={retry} />
    );
  }

  const live = query.data.articles.filter((article) => article.archivedAt === null);
  const archived = query.data.articles.filter((article) => article.archivedAt !== null);
  const liveRows = live.map((article) => (
    <ClothingArticleRow key={article.clothingArticleId} article={article} />
  ));
  const archivedRows = archived.map((article) => (
    <ClothingArticleRow key={article.clothingArticleId} article={article} />
  ));
  const liveList =
    live.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_ARTICLES}
      </KkText>
    ) : (
      <KkPanel>{liveRows}</KkPanel>
    );
  const archivedSection =
    archived.length === 0 ? null : (
      <KkPanelSection title={ARCHIVED_TITLE}>
        <KkPanel>{archivedRows}</KkPanel>
      </KkPanelSection>
    );

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      {liveList}
      {archivedSection}
    </Stack>
  );
};
