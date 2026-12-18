import { KkMeta } from '@furria/ui/KkMeta';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import Grid from '@mui/material/Grid';
import type { FC } from 'react';
import { NO_ORDERS_TEXT, ORDERS_SECTION_TITLE } from '../clothing-copy';
import type { ClothingOrderRow } from '../hooks/use-clothing-orders-page';
import { ClothingOrderCard } from './ClothingOrderCard';

const CARD_SIZE = { xs: 12, md: 6 } as const;

interface ClothingOrdersSectionProps {
  orders: readonly ClothingOrderRow[];
}

export const ClothingOrdersSection: FC<ClothingOrdersSectionProps> = ({ orders }) => {
  const cards = orders.map((order) => (
    <Grid key={order.clothingOrderId} size={CARD_SIZE}>
      <ClothingOrderCard order={order} />
    </Grid>
  ));
  const content =
    orders.length === 0 ? (
      <KkPanel variant="block">
        <KkMeta>{NO_ORDERS_TEXT}</KkMeta>
      </KkPanel>
    ) : (
      <Grid container spacing={1.5}>
        {cards}
      </Grid>
    );

  return <KkPanelSection title={ORDERS_SECTION_TITLE}>{content}</KkPanelSection>;
};
