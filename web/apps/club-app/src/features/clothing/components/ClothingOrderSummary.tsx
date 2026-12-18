import { KkChip } from '@furria/ui/KkChip';
import { KkFactLine } from '@furria/ui/KkFactLine';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import {
  OWED_LABEL,
  PAID_LABEL,
  PAYMENT_LABEL,
  PAYMENT_LABELS,
  PLACED_LABEL,
  STATUS_LABEL,
  STATUS_LABELS,
  TOTAL_LABEL,
} from '../clothing-copy';
import type { ClothingOrderFacts } from '../hooks/use-clothing-order-page';
import { STATUS_TONES } from '../order-view';
import type { MyClothingOrder } from '../schemas';

interface ClothingOrderSummaryProps {
  order: MyClothingOrder;
  facts: ClothingOrderFacts;
}

export const ClothingOrderSummary: FC<ClothingOrderSummaryProps> = ({ order, facts }) => {
  const status = <KkChip tone={STATUS_TONES[order.status]}>{STATUS_LABELS[order.status]}</KkChip>;
  const paid = facts.hasPaid ? <KkFactLine label={PAID_LABEL} value={facts.paid} /> : null;
  const owed = facts.owesCash ? (
    <>
      <KkFactLine label={OWED_LABEL} value={facts.owed} />
      <KkFactLine label={PAYMENT_LABEL} value={PAYMENT_LABELS.cashOnPickup} />
    </>
  ) : null;

  return (
    <Stack sx={{ minWidth: 0 }}>
      <KkFactLine label={STATUS_LABEL} value={status} />
      <KkFactLine label={PLACED_LABEL} value={facts.placedOn} />
      <KkFactLine label={TOTAL_LABEL} value={facts.total} />
      {paid}
      {owed}
    </Stack>
  );
};
