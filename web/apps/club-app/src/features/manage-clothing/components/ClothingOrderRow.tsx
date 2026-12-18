import { KkChip } from '@furria/ui/KkChip';
import { KkSummaryRow } from '@furria/ui/KkSummaryRow';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import {
  fullNameOf,
  orderHeadingOf,
  piecesOf,
  STATUS_WORDS,
  shortDayOf,
  variantLineOf,
} from '../clothing-hub-copy';
import { STATUS_TONES } from '../order-view';
import type { ManagedClothingOrder } from '../schemas';

const SEPARATOR = ' · ';

interface ClothingOrderRowProps {
  order: ManagedClothingOrder;
}

export const ClothingOrderRow: FC<ClothingOrderRowProps> = ({ order }) => {
  const hub = useClothingHubContext();
  const firstLine = order.lines[0];
  const firstPiece =
    firstLine === undefined
      ? ''
      : `${firstLine.articleName} ${variantLineOf(firstLine.colourName, firstLine.size)}`;
  const meta = [
    orderHeadingOf(order.clothingOrderId),
    shortDayOf(order.placedAt),
    piecesOf(order.lines.length),
    firstPiece,
  ].join(SEPARATOR);
  const selected = hub.pane?.kind === 'order' && hub.pane.clothingOrderId === order.clothingOrderId;
  const chip = (
    <KkChip tone={STATUS_TONES[order.status]} size="small">
      {STATUS_WORDS[order.status]}
    </KkChip>
  );
  const name = fullNameOf(order.person);
  const open = (): void => {
    hub.openOrder(order.clothingOrderId);
  };

  return (
    <KkSummaryRow
      title={name}
      meta={meta}
      trailing={chip}
      compactTrailing={chip}
      selected={selected}
      onClick={open}
    />
  );
};
