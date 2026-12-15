import { KkButton } from '@furria/ui/KkButton';
import { KkPriceField } from '@furria/ui/KkPriceField';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import {
  CASH_ACTION,
  CASH_BOOK,
  CASH_CANCEL,
  CASH_FIELD_LABEL,
  CASH_INVALID,
} from '../clothing-hub-copy';
import { useCashBox } from '../hooks/use-cash-box';

interface ClothingCashBoxProps {
  clothingOrderId: number;
  owedCents: number;
}

export const ClothingCashBox: FC<ClothingCashBoxProps> = ({ clothingOrderId, owedCents }) => {
  const box = useCashBox(clothingOrderId, owedCents);
  const helper = box.invalid ? CASH_INVALID : undefined;
  const fieldName = `cash-${clothingOrderId}`;

  if (!box.open) {
    return (
      <KkButton
        variant="outlined"
        size="small"
        onClick={box.start}
        sx={{ alignSelf: 'flex-start' }}
      >
        {CASH_ACTION}
      </KkButton>
    );
  }

  return (
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      <KkPriceField
        name={fieldName}
        label={CASH_FIELD_LABEL}
        value={box.text}
        onChange={box.setText}
        error={box.invalid}
        helperText={helper}
      />
      <Stack direction="row" sx={{ gap: 1 }}>
        <KkButton
          variant="contained"
          disabled={!box.canBook}
          loading={box.booking}
          onClick={box.book}
        >
          {CASH_BOOK}
        </KkButton>
        <KkButton variant="text" onClick={box.stop}>
          {CASH_CANCEL}
        </KkButton>
      </Stack>
    </Stack>
  );
};
