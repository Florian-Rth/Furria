import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { NO_ORDERS } from '../clothing-hub-copy';
import { useOrdersTab } from '../hooks/use-orders-tab';
import { ClothingMoreButton } from './ClothingMoreButton';
import { ClothingOrderFilters } from './ClothingOrderFilters';
import { ClothingOrdersContent } from './ClothingOrdersContent';

export const ClothingOrdersTab: FC = () => {
  const tab = useOrdersTab();
  const empty = tab.isEmpty ? (
    <KkText variant="body2" tone="secondary">
      {NO_ORDERS[tab.filter]}
    </KkText>
  ) : null;
  const more = tab.hasMore ? (
    <ClothingMoreButton loading={tab.loadingMore} onMore={tab.loadMore} />
  ) : null;

  return (
    <Stack sx={{ gap: 2, minWidth: 0 }}>
      <ClothingOrderFilters value={tab.filter} onChange={tab.chooseFilter} />
      {empty}
      <ClothingOrdersContent tab={tab} />
      {more}
    </Stack>
  );
};
