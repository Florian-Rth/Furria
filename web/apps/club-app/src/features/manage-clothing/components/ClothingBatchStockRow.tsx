import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkQuantityStepper } from '@furria/ui/KkQuantityStepper';
import { KkText } from '@furria/ui/KkText';
import type { KkSx } from '@furria/ui/kk-sx';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { variantLineOf, variantStepLabelsOf } from '../clothing-hub-copy';

const ROW = { alignItems: 'center', gap: 1.25, minWidth: 0 } as const;
const NAME = { flex: 1, minWidth: 0 } as const;

interface ClothingBatchStockRowProps {
  clothingVariantId: number;
  colourName: string;
  colourHex: string;
  size: string;
  quantity: number;
  max: number;
  onChange: (clothingVariantId: number, quantity: number) => void;
  sx?: KkSx;
}

export const ClothingBatchStockRow: FC<ClothingBatchStockRowProps> = ({
  clothingVariantId,
  colourName,
  colourHex,
  size,
  quantity,
  max,
  onChange,
  sx,
}) => {
  const name = variantLineOf(colourName, size);
  const stepLabels = variantStepLabelsOf(name);
  const change = (next: number): void => {
    onChange(clothingVariantId, next);
  };

  return (
    <Stack direction="row" sx={[ROW, ...(Array.isArray(sx) ? sx : [sx])]}>
      <KkColourDot colour={colourHex} />
      <KkText variant="body2" sx={NAME}>
        {name}
      </KkText>
      <KkQuantityStepper value={quantity} min={0} max={max} labels={stepLabels} onChange={change} />
    </Stack>
  );
};
