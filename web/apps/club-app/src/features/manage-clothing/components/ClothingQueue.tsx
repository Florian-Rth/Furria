import Grid from '@mui/material/Grid';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import type { QueuePerson } from '../hand-out-queue';
import type { OrdersTab } from '../hooks/use-orders-tab';
import { ClothingQueuePerson } from './ClothingQueuePerson';

const CARD_ALONE = { xs: 12, md: 6, xl: 4 } as const;
const CARD_BESIDE_PANE = { xs: 12, xl: 6 } as const;

interface ClothingQueueProps {
  persons: readonly QueuePerson[];
  tab: OrdersTab;
}

export const ClothingQueue: FC<ClothingQueueProps> = ({ persons, tab }) => {
  const { pane } = useClothingHubContext();
  const cardSize = pane === null ? CARD_ALONE : CARD_BESIDE_PANE;
  const items = persons.map((person) => (
    <Grid key={person.key} size={cardSize}>
      <ClothingQueuePerson person={person} tab={tab} />
    </Grid>
  ));

  return (
    <Grid container spacing={2}>
      {items}
    </Grid>
  );
};
