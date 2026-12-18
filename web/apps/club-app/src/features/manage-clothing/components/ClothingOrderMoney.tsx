import { KkMeta } from '@furria/ui/KkMeta';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { euroOf, OVERPAID_LABEL, OWED_LABEL, PAID_LABEL, TOTAL_LABEL } from '../clothing-hub-copy';
import type { ManagedClothingOrder } from '../schemas';

const SEPARATOR = ' · ';

interface ClothingOrderMoneyProps {
  order: ManagedClothingOrder;
}

export const ClothingOrderMoney: FC<ClothingOrderMoneyProps> = ({ order }) => {
  const summary = [
    `${TOTAL_LABEL} ${euroOf(order.totalCents)}`,
    `${PAID_LABEL} ${euroOf(order.paidCents)}`,
  ].join(SEPARATOR);
  const owed =
    order.owedCents < 0
      ? `${OVERPAID_LABEL} ${euroOf(-order.owedCents)}`
      : `${OWED_LABEL} ${euroOf(order.owedCents)}`;
  const owedTone = order.owedCents > 0 ? 'primary' : 'secondary';

  return (
    <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1, minWidth: 0 }}>
      <KkMeta sx={{ flex: 1, minWidth: 0 }}>{summary}</KkMeta>
      <KkText variant="subtitle2" tone={owedTone}>
        {owed}
      </KkText>
    </Stack>
  );
};
