import { KkFactLine } from '@furria/ui/KkFactLine';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { CartPayment } from '../cart';
import { PAYMENT_LABEL, PAYMENT_LABELS, PIECES_LABEL, TOTAL_LABEL } from '../clothing-copy';

interface ClothingCartSummaryProps {
  units: number;
  total: string;
  payment: CartPayment;
}

export const ClothingCartSummary: FC<ClothingCartSummaryProps> = ({ units, total, payment }) => (
  <Stack sx={{ minWidth: 0 }}>
    <KkFactLine label={PIECES_LABEL} value={units} />
    <KkFactLine label={PAYMENT_LABEL} value={PAYMENT_LABELS[payment]} />
    <KkFactLine label={TOTAL_LABEL} value={total} />
  </Stack>
);
