import { KkPanel } from '@furria/ui/KkPanel';
import Grid from '@mui/material/Grid';
import type { FC } from 'react';
import type { ClothingOrderFacts, ClothingOrderPage } from '../hooks/use-clothing-order-page';
import type { MyClothingOrder } from '../schemas';
import { ClothingOrderCancelDialog } from './ClothingOrderCancelDialog';
import { ClothingOrderLine } from './ClothingOrderLine';
import { ClothingOrderSummary } from './ClothingOrderSummary';

const LINES = { xs: 12, md: 7 } as const;
const FACTS = { xs: 12, md: 5 } as const;

interface ClothingOrderBodyProps {
  page: ClothingOrderPage;
  order: MyClothingOrder;
  facts: ClothingOrderFacts;
}

export const ClothingOrderBody: FC<ClothingOrderBodyProps> = ({ page, order, facts }) => {
  const lines = page.groups.map((group) => (
    <ClothingOrderLine
      key={group.key}
      clothingOrderId={order.clothingOrderId}
      group={group}
      onCancel={page.cancel.ask}
    />
  ));

  return (
    <Grid container spacing={2}>
      <Grid size={FACTS} sx={{ order: { xs: 1, md: 2 } }}>
        <ClothingOrderSummary order={order} facts={facts} />
      </Grid>
      <Grid size={LINES} sx={{ order: { xs: 2, md: 1 } }}>
        <KkPanel variant="list">{lines}</KkPanel>
      </Grid>
      <ClothingOrderCancelDialog cancel={page.cancel} />
    </Grid>
  );
};
