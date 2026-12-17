import { KkButton } from '@furria/ui/KkButton';
import { KkPanel } from '@furria/ui/KkPanel';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { handOutTickedOf } from '../clothing-hub-copy';
import type { QueuePerson } from '../hand-out-queue';
import { handOutBatchesOf, hasOpenLine } from '../hand-out-queue';
import type { OrdersTab } from '../hooks/use-orders-tab';
import { ClothingOrderBlock } from './ClothingOrderBlock';
import { ClothingQueuePersonHead } from './ClothingQueuePersonHead';

interface ClothingQueuePersonProps {
  person: QueuePerson;
  tab: OrdersTab;
}

export const ClothingQueuePerson: FC<ClothingQueuePersonProps> = ({ person, tab }) => {
  const tickedCount = handOutBatchesOf(person.orders, tab.ticked).reduce(
    (sum, batch) => sum + batch.clothingOrderLineIds.length,
    0,
  );
  const busy = tab.handingOut === person.key;
  const handOut = (): void => {
    tab.handOut(person);
  };
  const handOutButton = !person.orders.some(hasOpenLine) ? null : (
    <KkButton
      variant="contained"
      disabled={tickedCount === 0 || tab.handingOut !== null}
      loading={busy}
      onClick={handOut}
    >
      {handOutTickedOf(tickedCount)}
    </KkButton>
  );
  const blocks = person.orders.map((order) => (
    <ClothingOrderBlock
      key={order.clothingOrderId}
      order={order}
      ticked={tab.ticked}
      onToggle={tab.toggle}
      opensDetail
    />
  ));

  return (
    <KkPanel variant="block" sx={{ height: 1 }}>
      <Stack sx={{ gap: 1.5, minWidth: 0 }}>
        <ClothingQueuePersonHead person={person} />
        {blocks}
        {handOutButton}
      </Stack>
    </KkPanel>
  );
};
