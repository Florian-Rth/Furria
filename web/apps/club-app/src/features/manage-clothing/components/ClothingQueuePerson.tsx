import { KkButton } from '@furria/ui/KkButton';
import { KkPanel } from '@furria/ui/KkPanel';
import Stack from '@mui/material/Stack';
import type { FC, ReactNode } from 'react';
import { handOutTickedOf } from '../clothing-hub-copy';
import type { QueuePerson } from '../hand-out-queue';
import { handOutBatchesOf, onlyOwesMoney } from '../hand-out-queue';
import type { OrdersTab } from '../hooks/use-orders-tab';
import type { ManagedClothingOrder } from '../schemas';
import { ClothingOrderBlock } from './ClothingOrderBlock';
import { ClothingQueuePersonHead } from './ClothingQueuePersonHead';
import { ClothingSettleBlock } from './ClothingSettleBlock';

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
  const handOutButton =
    person.readyCount === 0 ? null : (
      <KkButton
        variant="contained"
        disabled={tickedCount === 0 || tab.handingOut !== null}
        loading={busy}
        onClick={handOut}
      >
        {handOutTickedOf(tickedCount)}
      </KkButton>
    );
  const blockOf = (order: ManagedClothingOrder): ReactNode =>
    onlyOwesMoney(order) ? (
      <ClothingSettleBlock key={order.clothingOrderId} order={order} />
    ) : (
      <ClothingOrderBlock
        key={order.clothingOrderId}
        order={order}
        ticked={tab.ticked}
        onToggle={tab.toggle}
        opensDetail
      />
    );
  const blocks = person.orders.map(blockOf);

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
