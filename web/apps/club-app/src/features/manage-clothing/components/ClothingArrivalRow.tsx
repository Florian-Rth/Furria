import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkMeta } from '@furria/ui/KkMeta';
import { KkQuantityStepper } from '@furria/ui/KkQuantityStepper';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import {
  arrivalNoteOf,
  orderedOfLine,
  variantLineOf,
  variantStepLabelsOf,
} from '../clothing-hub-copy';
import type { ArrivalRow } from '../hooks/use-arrival-pane';
import { STOCK_QUANTITY_MAX } from '../limits';

const SEPARATOR = ' · ';

interface ClothingArrivalRowProps {
  row: ArrivalRow;
  onChange: (clothingVariantId: number, quantity: number) => void;
}

export const ClothingArrivalRow: FC<ClothingArrivalRowProps> = ({ row, onChange }) => {
  const { variant, outcome } = row;
  const note = arrivalNoteOf(outcome);
  const meta =
    note === null
      ? orderedOfLine(variant.total)
      : [orderedOfLine(variant.total), note].join(SEPARATOR);
  const name = variantLineOf(variant.colourName, variant.size);
  const stepLabels = variantStepLabelsOf(name);
  const change = (next: number): void => {
    onChange(variant.clothingVariantId, next);
  };

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, px: 1.5, py: 0.75, minWidth: 0 }}>
      <KkColourDot colour={variant.colourHex} />
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <KkText variant="body2">{name}</KkText>
        <KkMeta>{meta}</KkMeta>
      </Stack>
      <KkQuantityStepper
        value={row.received}
        min={0}
        max={STOCK_QUANTITY_MAX}
        labels={stepLabels}
        onChange={change}
      />
    </Stack>
  );
};
