import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { linesInQueueOrder } from '../hand-out-queue';
import type { ManagedClothingOrder } from '../schemas';
import { ClothingCashBox } from './ClothingCashBox';
import { ClothingManagedLine } from './ClothingManagedLine';
import { ClothingOrderHead } from './ClothingOrderHead';
import { ClothingOrderMoney } from './ClothingOrderMoney';
import { ClothingPaymentRow } from './ClothingPaymentRow';

interface ClothingOrderBlockProps {
  order: ManagedClothingOrder;
  ticked: ReadonlySet<number> | null;
  onToggle: (clothingOrderLineId: number, checked: boolean) => void;
  opensDetail: boolean;
}

export const ClothingOrderBlock: FC<ClothingOrderBlockProps> = ({
  order,
  ticked,
  onToggle,
  opensDetail,
}) => {
  const lines = linesInQueueOrder(order.lines).map((line) => (
    <ClothingManagedLine
      key={line.clothingOrderLineId}
      clothingOrderId={order.clothingOrderId}
      line={line}
      ticked={ticked}
      showsPlot={!opensDetail}
      onToggle={onToggle}
    />
  ));
  const cash =
    order.owedCents > 0 ? (
      <ClothingCashBox clothingOrderId={order.clothingOrderId} owedCents={order.owedCents} />
    ) : null;

  const payments = opensDetail
    ? order.payments
        .filter((payment) => payment.undoneAt === null)
        .map((payment) => <ClothingPaymentRow key={payment.clothingPaymentId} payment={payment} />)
    : null;

  return (
    <Stack component="section" sx={{ minWidth: 0, gap: 0.5 }}>
      <ClothingOrderHead order={order} opensDetail={opensDetail} />
      <Stack sx={{ minWidth: 0 }}>{lines}</Stack>
      <ClothingOrderMoney order={order} />
      {payments}
      {cash}
    </Stack>
  );
};
