import { KkChip } from '@furria/ui/KkChip';
import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkMeta } from '@furria/ui/KkMeta';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { OPEN_ORDER_LABEL, orderHeadingOf, placedLineOf, STATUS_WORDS } from '../clothing-hub-copy';
import { STATUS_TONES } from '../order-view';
import type { ManagedClothingOrder } from '../schemas';

interface ClothingOrderHeadProps {
  order: ManagedClothingOrder;
  opensDetail: boolean;
}

export const ClothingOrderHead: FC<ClothingOrderHeadProps> = ({ order, opensDetail }) => {
  const hub = useClothingHubContext();
  const heading = opensDetail ? (
    <KkText variant="subtitle2">{orderHeadingOf(order.clothingOrderId)}</KkText>
  ) : null;
  const placed = placedLineOf(order.placedAt, order.person, order.placedBy);
  const open = (): void => {
    hub.openOrder(order.clothingOrderId);
  };
  const opener = opensDetail ? (
    <KkIconButton label={OPEN_ORDER_LABEL} icon="chevron" size="small" onClick={open} />
  ) : null;

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
      {heading}
      <KkMeta sx={{ flex: 1, minWidth: 0 }} lines={1}>
        {placed}
      </KkMeta>
      <KkChip tone={STATUS_TONES[order.status]} size="small">
        {STATUS_WORDS[order.status]}
      </KkChip>
      {opener}
    </Stack>
  );
};
