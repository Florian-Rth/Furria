import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkSelectRow } from '@furria/ui/KkSelectRow';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { INACTIVE_TAG, STOCK_COLUMNS, variantLineOf } from '../clothing-hub-copy';
import type { ClothingVariantStock } from '../schemas';

const SEPARATOR = ' · ';

interface ClothingStockRowProps {
  variant: ClothingVariantStock;
  selectedId: number | null;
  onSelect: (clothingVariantId: number) => void;
}

export const ClothingStockRow: FC<ClothingStockRowProps> = ({ variant, selectedId, onSelect }) => {
  const line = variantLineOf(variant.colourName, variant.size);
  const title = variant.isActive ? line : `${line} (${INACTIVE_TAG})`;
  const meta = [
    `${STOCK_COLUMNS.onHand} ${variant.onHand}`,
    `${STOCK_COLUMNS.reserved} ${variant.reserved}`,
    `${STOCK_COLUMNS.waiting} ${variant.waiting}`,
    ...(variant.inBatch > 0 ? [`${STOCK_COLUMNS.inBatch} ${variant.inBatch}`] : []),
  ].join(SEPARATOR);
  const free = `${variant.free} ${STOCK_COLUMNS.free}`;
  const trailing = (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexShrink: 0 }}>
      <KkColourDot colour={variant.colourHex} />
      <KkText variant="subtitle2">{free}</KkText>
    </Stack>
  );
  const selected = selectedId === variant.clothingVariantId;
  const select = (): void => {
    onSelect(variant.clothingVariantId);
  };

  return (
    <KkSelectRow
      title={title}
      meta={meta}
      trailing={trailing}
      selected={selected}
      dimmed={!variant.isActive}
      onClick={select}
    />
  );
};
