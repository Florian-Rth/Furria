import { KkChip } from '@furria/ui/KkChip';
import { KkIcon } from '@furria/ui/KkIcon';
import { KkMeta } from '@furria/ui/KkMeta';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { STATUS_LABELS } from '../clothing-copy';
import { CLOTHING_ORDER_PATH } from '../clothing-paths';
import type { ClothingOrderRow } from '../hooks/use-clothing-orders-page';
import { STATUS_TONES } from '../order-view';
import { ClothingOrderThumbs } from './ClothingOrderThumbs';

interface ClothingOrderCardProps {
  order: ClothingOrderRow;
}

export const ClothingOrderCard: FC<ClothingOrderCardProps> = ({ order }) => {
  const params = { orderId: String(order.clothingOrderId) };
  const owed = order.owed === null ? null : <KkMeta>{order.owed}</KkMeta>;

  return (
    <KkPanel
      variant="block"
      component={Link}
      to={CLOTHING_ORDER_PATH}
      params={params}
      chevron={false}
    >
      <Stack sx={{ gap: 1, minWidth: 0 }}>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
          <Stack sx={{ minWidth: 0, flex: 1 }}>
            <KkText variant="subtitle2">{order.heading}</KkText>
            <Stack direction="row" sx={{ columnGap: 1.5, flexWrap: 'wrap' }}>
              <KkMeta>{order.meta}</KkMeta>
              {owed}
            </Stack>
          </Stack>
          <KkChip tone={STATUS_TONES[order.status]}>{STATUS_LABELS[order.status]}</KkChip>
          <Stack aria-hidden>
            <KkMeta component="span">
              <KkIcon name="chevron" size="small" />
            </KkMeta>
          </Stack>
        </Stack>
        <ClothingOrderThumbs lines={order.thumbs} />
      </Stack>
    </KkPanel>
  );
};
