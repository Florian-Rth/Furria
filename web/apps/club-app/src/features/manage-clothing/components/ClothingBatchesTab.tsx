import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useClothingBatchesQuery } from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import {
  BATCH_HISTORY_TITLE,
  BATCH_OPEN_TITLE,
  NO_BATCH_HISTORY,
  NO_OPEN_BATCH,
} from '../clothing-hub-copy';
import { ClothingBatchRow } from './ClothingBatchRow';
import { ClothingLoadFailure } from './ClothingLoadFailure';

const SKELETON_ROWS = 4;

export const ClothingBatchesTab: FC = () => {
  const hub = useClothingHubContext();
  const query = useClothingBatchesQuery(hub.allowed);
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

  const { open, history } = query.data;
  const running = [
    ...(open === null ? [] : [open]),
    ...history.filter((batch) => batch.state === 'ordered'),
  ];
  const done = history.filter((batch) => batch.state !== 'ordered');
  const runningRows = running.map((batch) => (
    <ClothingBatchRow key={batch.clothingBatchId} batch={batch} />
  ));
  const doneRows = done.map((batch) => (
    <ClothingBatchRow key={batch.clothingBatchId} batch={batch} />
  ));
  const runningList =
    running.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_OPEN_BATCH}
      </KkText>
    ) : (
      <KkPanel>{runningRows}</KkPanel>
    );
  const doneList =
    done.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_BATCH_HISTORY}
      </KkText>
    ) : (
      <KkPanel>{doneRows}</KkPanel>
    );

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      <KkPanelSection title={BATCH_OPEN_TITLE}>{runningList}</KkPanelSection>
      <KkPanelSection title={BATCH_HISTORY_TITLE}>{doneList}</KkPanelSection>
    </Stack>
  );
};
