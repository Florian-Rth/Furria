import { KkPanelSection } from '@furria/ui/KkPanelSection';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PAYMENTS_TITLE } from '../clothing-hub-copy';
import type { ClothingPayment } from '../schemas';
import { ClothingPaymentRow } from './ClothingPaymentRow';

interface ClothingPaymentsProps {
  payments: readonly ClothingPayment[];
}

export const ClothingPayments: FC<ClothingPaymentsProps> = ({ payments }) => {
  const rows = payments.map((payment) => (
    <ClothingPaymentRow key={payment.clothingPaymentId} payment={payment} />
  ));

  return (
    <KkPanelSection title={PAYMENTS_TITLE}>
      <Stack sx={{ minWidth: 0 }}>{rows}</Stack>
    </KkPanelSection>
  );
};
